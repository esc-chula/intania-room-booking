"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

// ADR 0003: on desktop, render the app at a fixed 1920px design width and scale
// it to fit the viewport width, capped at 1:1. Below DESKTOP_MIN the children
// render unchanged, so the mobile-first fluid layout still runs.
const DESIGN_WIDTH = 1920;
const DESKTOP_MIN = 1024; // open question 31: the switch width (lg here)

export function DesktopCanvas({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [desktop, setDesktop] = useState(false);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number>();
  const [offset, setOffset] = useState(0);

  // Server render and the first client render both show the plain children
  // (desktop is false), so there is no hydration mismatch. The canvas turns on
  // after mount and corrects itself when the content resizes to 1920px wide.
  useEffect(() => {
    const el = inner.current;
    if (!el) return;

    function measure() {
      if (!el) return;
      // Includes the scrollbar, which covers a little of the right padding. A
      // scale that followed the scrollbar would change the page height, which
      // can remove the scrollbar and bring it back again, without end.
      const viewport = window.innerWidth;
      if (viewport < DESKTOP_MIN) {
        setDesktop(false);
        setHeight(undefined);
        setOffset(0);
        document.documentElement.style.removeProperty("--canvas-scale");
        return;
      }
      const next = Math.min(1, viewport / DESIGN_WIDTH);
      setDesktop(true);
      setScale(next);
      // For popups, which render outside the canvas (.canvas-zoom).
      document.documentElement.style.setProperty("--canvas-scale", `${next}`);
      // The transformed box keeps its unscaled layout height, so reserve the
      // scaled height on the wrapper or the page grows a tall empty gap.
      setHeight(el.scrollHeight * next);
      // Centre the design when it is not scaled down (viewport wider than 1920).
      setOffset(Math.max(0, (viewport - DESIGN_WIDTH * next) / 2));
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      document.documentElement.style.removeProperty("--canvas-scale");
    };
  }, []);

  const outerStyle: CSSProperties | undefined = desktop
    ? { height, overflow: "hidden" }
    : undefined;
  // Children that size to the window divide by --canvas-scale, because the
  // transform shrinks viewport units as well (see AppShell).
  const innerStyle:
    (CSSProperties & Record<"--canvas-scale", number>) | undefined = desktop
    ? {
        "--canvas-scale": scale,
        width: DESIGN_WIDTH,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
        marginLeft: offset,
      }
    : undefined;

  return (
    <div style={outerStyle}>
      <div ref={inner} style={innerStyle}>
        {children}
      </div>
    </div>
  );
}
