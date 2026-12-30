"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronIcon } from "./icons";

// Yana kayan ürün şeridi. Telefonda parmakla, bilgisayarda oklarla kayar.
export function ProductStrip({ children }: { children: React.ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const r = rail.current;
    if (!r) return;
    const start = r.scrollLeft < 4;
    const end = r.scrollLeft + r.clientWidth > r.scrollWidth - 4;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    if (!rail.current) return;
    const watcher = new ResizeObserver(measure);
    watcher.observe(rail.current);
    return () => watcher.disconnect();
  }, [measure]);

  const move = (dir: number) =>
    rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="serit-kutu">
      <div className="serit-ray" ref={rail} onScroll={measure}>
        {children}
      </div>
      <button type="button" className="serit-ok sol" aria-label="Geri" hidden={edge.start} onClick={() => move(-1)}>
        <ChevronIcon dir="left" />
      </button>
      <button type="button" className="serit-ok sag" aria-label="İleri" hidden={edge.end} onClick={() => move(1)}>
        <ChevronIcon />
      </button>
    </div>
  );
}
