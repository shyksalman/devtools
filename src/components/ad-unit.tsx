"use client";

import { useEffect, useRef, useState } from "react";

type AdWindow = Window & { adsbygoogle?: Array<Record<string, never>> };

export function AdUnit({ client, slot, placement }: {
  client: string;
  slot: string;
  placement: "banner" | "content";
}) {
  const unit = useRef<HTMLModElement>(null);
  const requested = useRef(false);
  const [nearViewport, setNearViewport] = useState(placement === "banner");

  useEffect(() => {
    const element = unit.current;
    if (nearViewport || !element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "250px" });

    observer.observe(element);
    return () => observer.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    const element = unit.current;
    if (!nearViewport || requested.current || !element) return;

    const observer = new ResizeObserver(() => {
      if (requested.current || element.clientWidth === 0) return;
      requested.current = true;
      observer.disconnect();
      const adWindow = window as AdWindow;
      (adWindow.adsbygoogle ??= []).push({});
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [nearViewport]);

  return (
    <aside aria-label="Advertisement" className={`display-ad display-ad--${placement}`}>
      <ins
        ref={unit}
        className="adsbygoogle"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={placement === "banner" ? "horizontal" : "auto"}
        data-full-width-responsive="false"
      />
    </aside>
  );
}
