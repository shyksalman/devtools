"use client";

import { useEffect, useRef, useState } from "react";

type AdWindow = Window & { adsbygoogle?: Array<Record<string, never>> };

export function AdUnit({ client, slot, placement }: {
  client: string;
  slot: string;
  placement: "banner" | "content";
}) {
  const unit = useRef<HTMLModElement>(null);
  const wrapper = useRef<HTMLElement>(null);
  const requested = useRef(false);
  const [nearViewport, setNearViewport] = useState(placement === "banner");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const element = unit.current;
    const container = wrapper.current;
    if (!element || !container) return;

    // Wait until a confirmed empty slot leaves the viewport before collapsing it.
    let visibility: IntersectionObserver | undefined;
    const status = new MutationObserver(() => {
      if (element.dataset.adStatus !== "unfilled") return;
      visibility ??= new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && element.dataset.adStatus === "unfilled") {
          setCollapsed(true);
          visibility?.disconnect();
        }
      });
      visibility.observe(container);
    });
    status.observe(element, { attributes: true, attributeFilter: ["data-ad-status"] });
    return () => {
      status.disconnect();
      visibility?.disconnect();
    };
  }, []);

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
    <aside ref={wrapper} hidden={collapsed} aria-label="Advertisement" className={`display-ad display-ad--${placement}`}>
      <ins
        ref={unit}
        className="adsbygoogle"
        data-ad-client={client}
        data-ad-slot={slot}
        data-full-width-responsive="false"
      />
    </aside>
  );
}
