import Image from 'next/image'
import { connection } from 'next/server'
import Hero from '../components/Hero'
import Catalog from '../components/Catalog'
import Logo from '../components/Logo'
import { single } from '../lib/catalog'

export default async function Home() {
  await connection()
  const released = Date.now() >= single.releaseAt.getTime()

  return (
    <>
      <main>
        <div className='landing' id='home'>
          <Hero />
        </div>
        <Catalog initiallyReleased={released} />
        <section id='label'>
          <small>The label</small>
          <h2>
            Real music.
            <br />
            Imaginary people.
          </h2>
          <p>
            Vellmont Music is an independent label for fictional artists. We use AI to make their music and build the worlds they live in, from a singer’s mask
            to the story behind a single.
            <br />
            <br />
            We understand why so many people want nothing to do with AI. It’s hard to get excited about the future when the people selling it to you are
            actively trying to replace you.
            <br />
            <br />
            We’re already living in the dystopia we were warned about. The people in power are going to use these tools whether we do or not. And when the time
            comes to fight back, we can’t afford to let them be the only ones who know how.
          </p>
        </section>
        <section id='why-ai' aria-labelledby='studio-note'>
          <Image
            src='/lifetime-of-listening.webp'
            alt='A child in headphones framed by a gold record, with a protest march silhouetted across their shoulders.'
            width={1254}
            height={1254}
            sizes='(max-width: 740px) 88vw, 41vw'
          />
          <div>
            <small>A note from the studio</small>
            <h2 id='studio-note'>
              Why we use AI<span>.</span>
            </h2>
            <p>
              If I ever wrote my life story, the chapters would be named after the music I was listening to at the time. After a lifetime of listening, AI has
              given me a way to finally make the music I’ve always heard in my head.
            </p>
            <p>
              But I think a lot about the artists who put those sounds there in the first place. If their music was used to train these tools, did anyone bother
              to ask them? Did they see a dime? At Vellmont, we believe they deserve a say and a paycheck.
            </p>
            <p>We’re a small studio trying to make the kind of music that makes you hit repeat before the song’s even over.</p>
            <p>
              And yeah, there’s a certain irony in using AI to fight the very capitalist system that created it. We’re good with that. As long as we have access
              to these tools, that’s exactly what we intend to do.
            </p>
            <p className='signoff'>And if we make any money along the way, we’re going to help fund the revolution. Full stop.</p>
          </div>
        </section>
      </main>
      <footer>
        <Logo dark />
        <a href='#home'>Back to top</a>
      </footer>
    </>
  )
}
