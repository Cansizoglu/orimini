"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Banner } from "@/lib/types";
import { SafeImage } from "./SafeImage";
import { ChevronIcon } from "./icons";

type Slide = Banner & { href: string; external: boolean };

// Anasayfanın üstündeki slider. Slaytlar paneldeki Slider / Bannerlar sayfasından gelir.
export function HomeSlider({ slides }: { slides: Slide[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) setCurrent((c) => (c + 1) % count);
    }, 6000);
    return () => clearInterval(timer);
  }, [count, paused, current]);

  if (count === 0) return null;
  const go = (i: number) => setCurrent((i + count) % count);

  return (
    <section
      className="slider"
      aria-roledescription="slider"
      aria-label="Öne çıkanlar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const diff = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
        touchX.current = null;
        if (Math.abs(diff) > 45) go(current + (diff < 0 ? 1 : -1));
      }}
    >
      <div className="slides" style={{ transform: `translateX(-${current * 100}%)` }}>
        {slides.map((s, i) => {
          const Title = i === 0 ? "h1" : "h2";
          return (
            <article
              key={s.id}
              className={`slide${s.image ? "" : " slide-yazi"}`}
              style={{ "--tint": s.bgColor } as React.CSSProperties}
              aria-roledescription="slayt"
              aria-label={`${i + 1} / ${count}`}
              inert={i !== current}
            >
              <div className="slide-text">
                <Title>{s.title}</Title>
                {s.subtitle && <p>{s.subtitle}</p>}
                {s.buttonText &&
                  (s.external ? (
                    <a className="btn btn-primary btn-large" href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.buttonText}
                    </a>
                  ) : (
                    <Link className="btn btn-primary btn-large" href={s.href}>
                      {s.buttonText}
                    </Link>
                  ))}
              </div>
              {s.image && (
                <div className="slide-media">
                  <SafeImage src={s.image} alt={s.title} fill priority={i === 0} sizes="(max-width: 860px) 100vw, 50vw" />
                </div>
              )}
            </article>
          );
        })}
      </div>
      {count > 1 && (
        <>
          <button type="button" className="slider-ok sol" aria-label="Önceki" onClick={() => go(current - 1)}>
            <ChevronIcon dir="left" />
          </button>
          <button type="button" className="slider-ok sag" aria-label="Sonraki" onClick={() => go(current + 1)}>
            <ChevronIcon />
          </button>
          <div className="slider-noktalar">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`${i + 1}. slayt`}
                aria-current={i === current || undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
