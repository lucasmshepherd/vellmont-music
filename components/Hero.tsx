"use client";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { mountEmblem } from "../lib/emblem";
export default function Hero() {
  const target = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);
  const controls = useRef<ReturnType<typeof mountEmblem> | null>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMoving(!media.matches);
    update();
    media.addEventListener("change", update);
    const controller = mountEmblem(target.current!);
    controls.current = controller;
    return () => {
      media.removeEventListener("change", update);
      controller.dispose();
    };
  }, []);
  useEffect(() => controls.current?.play(moving), [moving]);
  return (
    <>
      <header>
        <Logo />
        <nav>
          <a href="#releases">Releases</a>
          <a href="#artists">Artists</a>
          <a href="#label">Label</a>
          <a href="#why-ai">Why AI?</a>
        </nav>
        <button
          id="motion"
          aria-pressed={moving}
          onClick={() => setMoving(!moving)}
        >
          <i />
          <span>Motion {moving ? "on" : "off"}</span>
        </button>
      </header>
      <section className="hero">
        <div className="copy">
          <div className="meta">
            <svg
              width="34"
              height="23"
              viewBox="0 0 34 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M1 10v4m4-8v12M9 2v20m4-15v10m4-7v4m4-11v18m4-15v12m4-10v8m4-6v4" />
            </svg>
            Independent music label
          </div>
          <h1>
            Naturally
            <br />
            Alien<span>.</span>
          </h1>
          <a className="cta" href="#releases">
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="3" />
              <path d="M5 12a7 7 0 017-7M19 12a7 7 0 01-7 7" />
            </svg>
            Explore releases
          </a>
        </div>
        <div className="stage">
          <div className="shadow" />
          <div
            className="object"
            ref={target}
            tabIndex={0}
            role="group"
            aria-label="Rotatable gold alien sculpture. Drag or use arrow keys to rotate. Double-click or press Home to reset."
          >
            <img
              src="/gold.webp"
              alt="Gold Vellmont alien monogram"
              fetchPriority="high"
            />
            <canvas aria-hidden />
          </div>
          <div className="hint">
            <svg
              width="28"
              height="18"
              viewBox="0 0 30 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <ellipse
                cx="15"
                cy="9"
                rx="14"
                ry="5"
                transform="rotate(-15 15 9)"
              />
              <circle cx="15" cy="9" r="7.8" />
              <circle cx="25" cy="10" r="2" fill="currentColor" />
            </svg>
            Drag to rotate
          </div>
        </div>
      </section>
    </>
  );
}
