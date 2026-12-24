// The renderer owns the DOM listeners and GPU resources for one mounted emblem.
export function mountEmblem(object: HTMLDivElement) {
  const face = object.querySelector("img")!,
    canvas = object.querySelector("canvas")!;
  const abort = new AbortController();
  let moving = false,
    visible = true,
    clock = 0,
    previous = 0,
    frame = 0,
    yaw = -0.22,
    pitch = 0.025;
  let drag: { x: number; y: number; a: number; b: number } | null = null;
  let render: ((a: number, b: number, lift: number) => void) | undefined;
  let cleanup = () => {};
  function wake() {
    if (!frame && visible && !abort.signal.aborted)
      frame = requestAnimationFrame(tick);
  }
  function tick(t: number) {
    frame = 0;
    if (!visible) return;
    if (moving && !drag) clock += Math.min(48, t - (previous || t)) * 0.001;
    previous = t;
    const a = yaw + 0.17 * Math.sin(clock * 0.75),
      b = pitch + 0.05 * Math.sin(clock * 0.6),
      lift = 0.031 * Math.sin(clock * 1.35);
    if (render) render(a, b, lift);
    else
      face.style.transform =
        "perspective(820px) translateY(" +
        -50 * lift +
        "%) rotateY(" +
        Math.sin(a) * 40 +
        "deg) rotateX(" +
        b * 50 +
        "deg)";
    if (moving && !drag) wake();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(object);
  const opts = { signal: abort.signal };
  object.addEventListener(
    "pointerdown",
    (e) => {
      drag = { x: e.clientX, y: e.clientY, a: yaw, b: pitch };
      object.setPointerCapture(e.pointerId);
    },
    opts,
  );
  object.addEventListener(
    "pointermove",
    (e) => {
      if (!drag) return;
      yaw = drag.a + (6 * (e.clientX - drag.x)) / object.clientWidth;
      pitch = Math.max(
        -0.7,
        Math.min(
          0.7,
          drag.b + (3 * (e.clientY - drag.y)) / object.clientHeight,
        ),
      );
      wake();
    },
    opts,
  );
  object.addEventListener(
    "lostpointercapture",
    () => {
      drag = null;
      wake();
    },
    opts,
  );
  function reset() {
    yaw = -0.22;
    pitch = 0.025;
    clock = 0;
    wake();
  }
  object.addEventListener("dblclick", reset, opts);
  object.addEventListener(
    "keydown",
    (e) => {
      switch (e.key) {
        case "ArrowLeft":
          yaw -= 0.25;
          break;
        case "ArrowRight":
          yaw += 0.25;
          break;
        case "ArrowDown":
          pitch = Math.min(0.7, pitch + 0.15);
          break;
        case "ArrowUp":
          pitch = Math.max(-0.7, pitch - 0.15);
          break;
        case "Home":
          reset();
          break;
        default:
          return;
      }
      e.preventDefault();
      wake();
    },
    opts,
  );
  async function setup() {
    const context = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
    });
    if (!context) return;
    const gl = context;
    const response = await fetch("/emblem.bin", opts);
    if (!response.ok) throw Error("Emblem unavailable");
    const mesh = await response.arrayBuffer();
    if (abort.signal.aborted) return;
    // Header: vertex count. Interleaved XYZ and normals, then triangle indices.
    const count = new Uint32Array(mesh, 0, 1)[0];
    const vertices = new Float32Array(mesh, 4, count * 6),
      indices = new Uint16Array(mesh, 4 + count * 24);
    const prog = gl.createProgram()!;
    function shader(type: number, code: string) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, code);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh) || "Shader compile error");
      gl.attachShader(prog, sh);
      gl.deleteShader(sh);
    }
    shader(
      gl.VERTEX_SHADER,
      `
 attribute vec3 pos;attribute vec3 normal;
 uniform vec3 turn;varying vec3 norm;varying vec3 xyz;
 void main(){
 float a=turn.x,b=turn.y;
 mat3 yaw=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
 mat3 pitch=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
 mat3 roll=mat3(.997,-.077,0.,.077,.997,0.,0.,0.,1.);
 mat3 rot=roll*pitch*yaw;
 vec3 p=rot*pos;
 gl_Position=vec4(p.xy*.88+vec2(0.,turn.z-.026),-p.z*.55,1.);
 xyz=p;norm=rot*normal;
 }`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `
 precision highp float;
 varying vec3 norm;varying vec3 xyz;
 void main(){
 vec3 n=normalize(norm);
 vec3 v=normalize(vec3(0.,0.,4.5)-xyz);
 vec3 r=reflect(-v,n);
 float t=r.y+.28*r.x+.16*sin(5.*r.x+1.1*r.z);
 // Reflect soft studio lights across a warm, polished gold surface.
 vec3 shadow=vec3(.19,.095,.026),gold=vec3(1.,.76,.33);
 vec3 c=mix(shadow,gold,smoothstep(-.58,.21,t));
 c=mix(c,shadow,smoothstep(.04,.085,t)*.96);
 c=mix(c,gold,smoothstep(.19,.64,t));
 c+=vec3(.49,.34,.43)*smoothstep(.52,.59,t)*(1.-smoothstep(.66,.71,t));
 c+=vec3(.84,.62,.27)*smoothstep(-.8,-.65,t)*(1.-smoothstep(-.58,-.54,t));
 float q=r.x-.17*r.y;
 c+=vec3(.97,.86,.61)*smoothstep(.73,.79,q)*(1.-smoothstep(.83,.85,q));
 c+=vec3(.86,.68,.35)*smoothstep(-.98,-.94,q)*(1.-smoothstep(-.8,-.76,q));
 c+=vec3(.58,.29,.05)*exp(-abs(t+.42)*18.);
 c+=vec3(.87,.68,.43)*pow(1.-abs(dot(n,v)),4.);
 gl_FragColor=vec4(c,1.);
 }`,
    );
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(prog) || "Shader link error");
    gl.useProgram(prog);
    const vertexBuffer = gl.createBuffer(),
      indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    for (const [key, offset] of [
      ["pos", 0],
      ["normal", 12],
    ] as const) {
      const loc = gl.getAttribLocation(prog, key);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    const turn = gl.getUniformLocation(prog, "turn");
    render = (a, b, lift) => {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(turn, a, b, lift);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };
    const resize = new ResizeObserver(() => {
      const w = Math.min(
        1550,
        Math.round(object.clientWidth * Math.max(1.5, devicePixelRatio)),
      );
      canvas.width = canvas.height = w;
      gl.viewport(0, 0, w, w);
      wake();
      face.hidden = true;
    });
    resize.observe(object);
    cleanup = () => {
      resize.disconnect();
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(prog);
      face.hidden = false;
      render = undefined;
    };
  }
  function start() {
    setup().catch(() => {
      face.hidden = false;
      wake();
    });
  }
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      cleanup();
      wake();
    },
    opts,
  );
  canvas.addEventListener("webglcontextrestored", start, opts);
  start();
  return {
    play(active: boolean) {
      moving = active;
      wake();
    },
    dispose() {
      abort.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      cleanup();
    },
  };
}
