"use client";
import { useEffect, useRef, useState } from "react";
import { artist, single } from "../lib/catalog";

function ReleaseDate({
  released,
  compact = false,
}: {
  released: boolean;
  compact?: boolean;
}) {
  const date = single.releaseAt.toLocaleDateString("en-US", {
    timeZone: "America/Phoenix",
    month: compact ? "short" : "long",
    day: "numeric",
    year: "numeric",
  });
  return (
    <small className="release-date">
      <time dateTime={single.releaseAt.toISOString()}>
        {`${released ? "Released" : "Releases"} ${date}`}
      </time>
    </small>
  );
}

function ArtistWebsite() {
  const domain = new URL(artist.website).hostname;
  return (
    <a
      className="underline"
      href={artist.website}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${domain} (opens in a new tab)`}
    >
      {domain} <span aria-hidden>↗</span>
    </a>
  );
}

export default function Catalog({
  initiallyReleased,
}: {
  initiallyReleased: boolean;
}) {
  const [released, setReleased] = useState(initiallyReleased);
  const dialog = useRef<HTMLDialogElement>(null);
  const show = () => dialog.current?.showModal();

  useEffect(() => {
    if (initiallyReleased) return;

    let timer: number;
    function checkRelease() {
      const remaining = single.releaseAt.getTime() - Date.now();
      if (remaining <= 0) {
        setReleased(true);
        return;
      }
      // Cap long waits to stay within the browser's timeout limit.
      timer = window.setTimeout(checkRelease, Math.min(remaining, 86_400_000));
    }
    checkRelease();
    return () => window.clearTimeout(timer);
  }, [initiallyReleased]);

  return (
    <>
      <section id="releases">
        <button id="release" onClick={show} aria-haspopup="dialog">
          <img src={single.artwork} alt="" />
          <span className="title">
            <ReleaseDate released={released} compact />
            <strong>{single.title}</strong>
          </span>
          <span className="act">{artist.name}</span>
          <span className="genre">{artist.genre}</span>
          <span className="details">
            View release <b aria-hidden>+</b>
          </span>
        </button>
      </section>
      <section id="artists" className="dark">
        <div>
          <small>Artist spotlight</small>
          <h2>{artist.name}</h2>
          <p>{artist.bio}</p>
          <div className="catalog-actions">
            <button className="underline" onClick={show}>
              {single.title}
            </button>
            <ArtistWebsite />
          </div>
        </div>
        <img
          src={artist.photo}
          alt="Dead Herd’s vocalist wearing a horned mask in stage fog"
        />
      </section>
      <dialog
        ref={dialog}
        aria-labelledby="track"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button
          className="close"
          aria-label="Close release"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <img
          src={single.artwork}
          alt="A red-eyed ram breaks through a wooden coffin, scattering splinters and nails"
        />
        <article>
          <small>{artist.name} · Single</small>
          <h2 id="track">{single.title}</h2>
          <ReleaseDate released={released} />
          <p>{single.description}</p>
          <div className="catalog-actions">
            <a
              href="#artists"
              className="underline"
              onClick={() => dialog.current?.close()}
            >
              Meet {artist.name}
            </a>
            <ArtistWebsite />
          </div>
        </article>
      </dialog>
    </>
  );
}
