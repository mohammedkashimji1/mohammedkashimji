import { useEffect, useRef, useState } from "react";
import baseDesktop from "@/assets/Base_image_desktop.png.asset.json";
import revealDesktop from "@/assets/Reveal_image_desktop.png.asset.json";
import baseMobile from "@/assets/Base_image_mobile.png.asset.json";
import revealMobile from "@/assets/Reveal_image_mobile.png.asset.json";
import resumeAsset from "@/assets/resume.pdf.asset.json";

const GITHUB_URL = "https://github.com/mohammedkashimji1";

const DESKTOP_RADIUS = 235;
const MOBILE_RADIUS = 150;

const LINKEDIN_URL =
  "https://www.linkedin.com/in/mohammed-kashimji-b95ba92ba?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app";
const EMAIL = "mohammedkashimji22@gmail.com";

function Monogram() {
  return (
    <svg
      className="mk-monogram"
      viewBox="0 0 40 40"
      width="34"
      height="34"
      role="img"
      aria-label="Mohammed Kashimji monogram"
    >
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <path
        d="M11 27V13l5.4 8L21.8 13v14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path d="M26 13v14M33 13l-6 6.6 6 7.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function ContactMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown as EventListener);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown as EventListener);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="mk-contact" ref={wrapRef}>
      <button
        type="button"
        className="mk-pill"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        Let&rsquo;s talk
      </button>
      {open && (
        <div className="mk-menu" role="menu" aria-label="Contact options">
          <a
            className="mk-menu-item"
            role="menuitem"
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            LinkedIn
          </a>
          <a className="mk-menu-item" role="menuitem" href={`mailto:${EMAIL}`} onClick={() => setOpen(false)}>
            Email
          </a>
        </div>
      )}
    </div>
  );
}

export default function GlassHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const raw = useRef({ x: -999, y: -999 });
  const smooth = useRef({ x: -999, y: -999 });
  const radius = useRef(0);
  const targetRadius = useRef(0);
  const tracking = useRef(false);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const posFactor = reduced ? 1 : 0.14;
    const radFactor = reduced ? 1 : 0.12;

    const loop = () => {
      smooth.current.x += (raw.current.x - smooth.current.x) * posFactor;
      smooth.current.y += (raw.current.y - smooth.current.y) * posFactor;
      radius.current += (targetRadius.current - radius.current) * radFactor;
      el.style.setProperty("--reveal-x", `${smooth.current.x}px`);
      el.style.setProperty("--reveal-y", `${smooth.current.y}px`);
      el.style.setProperty("--reveal-radius", `${Math.max(radius.current, 0)}px`);
      frame.current = requestAnimationFrame(loop);
    };
    frame.current = requestAnimationFrame(loop);

    const setPoint = (e: PointerEvent, snap: boolean) => {
      const rect = el.getBoundingClientRect();
      raw.current.x = e.clientX - rect.left;
      raw.current.y = e.clientY - rect.top;
      if (snap) {
        smooth.current.x = raw.current.x;
        smooth.current.y = raw.current.y;
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setPoint(e, true);
      targetRadius.current = DESKTOP_RADIUS;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        setPoint(e, false);
        targetRadius.current = DESKTOP_RADIUS;
      } else if (tracking.current) {
        setPoint(e, false);
      }
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetRadius.current = 0;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      tracking.current = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* not supported */
      }
      setPoint(e, true);
      targetRadius.current = MOBILE_RADIUS;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      tracking.current = false;
      targetRadius.current = 0;
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className="mk-hero"
      aria-label="Introduction"
      style={
        {
          "--base-desktop": `url("${baseDesktop.url}")`,
          "--reveal-desktop": `url("${revealDesktop.url}")`,
          "--base-mobile": `url("${baseMobile.url}")`,
          "--reveal-mobile": `url("${revealMobile.url}")`,
        } as React.CSSProperties
      }
    >
      <div className="mk-layer mk-base" aria-hidden="true" />
      <div className="mk-layer mk-reveal" aria-hidden="true" />
      <div className="mk-grid" aria-hidden="true">
        <div className="mk-grid-lines" />
        <div className="mk-circle" />
      </div>

      <header className="mk-nav-wrap">
        <nav className="mk-nav" aria-label="Primary">
          <a className="mk-brand" href="#top">
            <Monogram />
            <span>MOHAMMED KASHIMJI</span>
          </a>
          <div className="mk-nav-links">
            <button type="button" className="mk-nav-link" onClick={() => scrollToId("about")}>
              About
            </button>
            <button type="button" className="mk-nav-link" onClick={() => scrollToId("work")}>
              Work
            </button>
          </div>
          <ContactMenu />
        </nav>
      </header>

      <h1 className="mk-headline">
        <span className="mk-line mk-l1">Building Tomorrow</span>
        <span className="mk-line mk-l2">with Artificial</span>
        <span className="mk-line mk-l3">Intelligence</span>
      </h1>

      <p className="mk-tagline">
        <span>AIML Student</span>
        <span>AI &amp; GenAI Enthusiast</span>
        
      </p>

      <div className="mk-intro">
        <p>Building at the intersection of Artificial Intelligence, Innovation &amp; Business</p>
        <div className="mk-intro-actions">
          <a className="mk-pill mk-pill-lg" href={GITHUB_URL} target="_blank" rel="noreferrer">
            Explore my work
          </a>
          <a
            className="mk-pill mk-pill-lg"
            href={resumeAsset.url}
            target="_blank"
            rel="noreferrer"
            download="Mohammed_Kashimji_Resume.pdf"
            onClick={(e) => {
              e.preventDefault();
              window.open(new URL(resumeAsset.url, window.location.origin).href, "_blank", "noopener");
            }}
          >
            My Resume
          </a>
        </div>
      </div>
    </section>
  );
}
