import Hero from "../components/Hero";
import Catalog from "../components/Catalog";
import Logo from "../components/Logo";

export default function Home() {
  return (
    <>
      <main>
        <div className="landing" id="home">
          <Hero />
        </div>
        <Catalog />
        <section id="label">
          <small>The label</small>
          <h2>
            Real music.
            <br />
            Imaginary people.
          </h2>
          <p>
            Vellmont Music is an independent label for fictional artists. We use
            AI to make their music and build the worlds they live in, from a
            singer’s mask to the story behind a single.
          </p>
        </section>
      </main>
      <footer>
        <Logo dark />
        <a href="#home">Back to top</a>
      </footer>
    </>
  );
}
