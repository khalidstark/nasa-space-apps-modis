"use client";

// Floating nav for the story pages: clear over the dark scenes, frosted over the light
// sections (it checks what is under it), and it tucks away while you scroll down.

import { useEffect, useRef, useState } from "react";
import Brand from "./Brand";
import WarpLink from "./WarpLink";

export default function Nav({ current }: { current?: "explore" | "method" }) {
  const ref = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<"dark" | "light">("dark");
  const [tucked, setTucked] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY, raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      const h = ref.current?.offsetHeight ?? 72;
      const under = document.elementsFromPoint(window.innerWidth / 2, h + 2).find((el) => !ref.current?.contains(el));
      setTone(under?.closest(".light") ? "light" : "dark");
      setSolid(y > 40);
      setTucked(y > 320 && y > lastY + 2);
      if (y < lastY - 2) setTucked(false);
      lastY = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <nav ref={ref} className="nav-float" data-tone={tone} data-solid={solid || undefined} data-tucked={tucked || undefined} aria-label="Main">
      <div className="nav-inner wrap">
        <Brand />
        <div className="nav-links">
          <WarpLink href="/method" aria-current={current === "method" ? "page" : undefined}>Method</WarpLink>
          <WarpLink className="btn btn-fire" href="/explore" aria-current={current === "explore" ? "page" : undefined}>
            Open the calendar
          </WarpLink>
        </div>
      </div>
    </nav>
  );
}
