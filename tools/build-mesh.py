"""Generate a rounded 3-D badge from the Vellmont SVG using numpy, scipy and matplotlib."""
from matplotlib.path import Path
from scipy.spatial import Delaunay
from scipy.special import logsumexp
import numpy as np,re
d=open("public/vellmont-alien.svg").read().split(' d="')[1].split('"')[0]
loops=[]
for part in d.split('M')[1:]:
    pts=[]
    for typ,coords in re.findall(r'([MLQC])([^MLQCZ]+)','M'+part):
        cp=np.array([float(x) for x in coords.split()]).reshape(-1,2)
        if typ in 'ML':pts.extend(cp)
        else:
            t=np.linspace(0,1,101)[1:,None,None]
            p=np.array([pts[-1],*cp])[None,...]
            for i in cp:p=p[:,:-1]*(1-t)+p[:,1:]*t
            pts.extend(p[:,0])
    p=np.array(pts)
    if np.allclose(p[0],p[-1]):p=p[:-1]
    loops.append(p)
def inside(x):
    return np.logical_xor.reduce([Path(p).contains_points(x) for p in loops])
def distances(x):
    ds=[]
    for p in loops:
        a=p;v=np.roll(a,-1,0)-a
        blocks=[]
        for i in range(0,len(x),512):
            delta=x[i:i+512,None,:]-a
            u=np.clip((delta*v).sum(2)/(v*v).sum(1),0,1)
            blocks.append(np.sqrt(((delta-u[:,:,None]*v)**2).sum(2).min(1)))
        ds.append(np.concatenate(blocks))
    return np.array(ds)
edge=[]
for p in loops:
    for a,b in zip(p,np.roll(p,-1,0)):
        edge.extend(np.linspace(a,b,int(np.ceil(np.linalg.norm(a-b)/.38)),endpoint=False))
n=len(edge)
grid=np.mgrid[0:72:.38,0:60:.38].reshape(2,-1).T
grid=grid[inside(grid)]
grid=grid[distances(grid).min(0)>.19]
p=np.vstack((edge,grid))
tris=Delaunay(p).simplices
tris=tris[inside(p[tris].mean(1))]
# Check the silhouette and the openings before extrusion.
from collections import Counter
edges=Counter(tuple(sorted((a,b))) for tri in tris for a,b in zip(tri,np.roll(tri,-1)))
border=[(a,b) for (a,b),k in edges.items() if k==1]
assert len(border)==n and max(max(b) for b in border)<n
def positions(p):
    dist=distances(p)
    d=dist.min(0)
    soft=-logsumexp(-dist*1.7,axis=0)/1.7
    x,y=(p-[36,30]).T
    thick=1.15+1.28*np.sqrt(np.maximum(0,1-np.maximum(0,1-d/1.48)**2))+.24*soft
    z=2.8-.0035*x*x-.0016*y*y
    return np.stack([x,-y,z+thick],1),np.stack([x,-y,z-thick],1)
front,back=positions(p)
pts=np.vstack((front,back))
sides=[]
m=len(p)
for tri in tris:
    for a,b in zip(tri,np.roll(tri,-1)):
        if a<n and b<n and edges[tuple(sorted((a,b)))]==1:sides.extend([[a,b,a+m],[a+m,b,b+m]])
faces=np.vstack((tris[:,::-1],tris+m,sides))
norm=np.zeros_like(pts)
a,b,c=pts[faces].transpose(1,0,2)
fn=np.cross(b-a,c-a)
fn/=np.linalg.norm(fn,axis=1)[:,None]
for i in range(3):np.add.at(norm,faces[:,i],fn)
norm/=np.linalg.norm(norm,axis=1)[:,None]
# Keep straight walls optically smooth independent of triangle spacing.
acc=np.zeros((n,3))
for a,b in border:
    tangent=front[b,:2]-front[a,:2]
    side=np.array([tangent[1],-tangent[0],0.0]);side/=np.linalg.norm(side)
    if np.dot(norm[a]+norm[b],side)<0:side=-side
    acc[a]+=side;acc[b]+=side
for j in [0,m]:norm[j:j+n]=acc/np.maximum(1e-8,np.linalg.norm(acc,axis=1)[:,None])
assert len(pts)<65536 and np.isfinite(norm).all()
with open('public/emblem.bin','wb') as f:
    np.array([len(pts)],'<u4').tofile(f)
    np.hstack((pts/36,norm)).astype('<f4').tofile(f)
    faces.astype('<u2').tofile(f)
print(len(pts),len(faces))
