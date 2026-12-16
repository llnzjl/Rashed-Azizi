"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { HiCheck, HiMagnifyingGlass, HiOutlineHeart, HiXMark } from "react-icons/hi2";
import { useTranslation } from "@/lib/i18n/client";
import { SectionTitle } from "./section-title";

function DemoCard({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return <article className={`micro-card ${className}`}><h3>{title}</h3><div className="micro-stage">{children}</div></article>;
}

export function SquashToggle() {
  const [on, setOn] = useState(false);
  const reduced = useReducedMotion();
  return <button type="button" role="switch" aria-checked={on} aria-label="Toggle demo" className={`micro-toggle ${on ? "is-on" : ""}`} onClick={() => setOn(!on)}>
    <motion.span className="micro-toggle-knob" animate={reduced ? { x: on ? 22 : 0 } : { x: on ? 22 : 0, scaleX: on ? [1, 1.48, 1] : [1, 1.48, 1] }} transition={reduced ? { duration: 0 } : { x: { type: "spring", stiffness: 520, damping: 34 }, scaleX: { duration: 0.34, times: [0, 0.55, 1], ease: [0.2, 0.75, 0.3, 1] } }} />
  </button>;
}

export function HoldToConfirm() {
  const [done, setDone] = useState(false);
  const start = useRef(0);
  const frame = useRef(0);
  const progress = useMotionValue(0);
  const easedProgress = useSpring(progress, { stiffness: 150, damping: 24, mass: 0.5 });
  const reduced = useReducedMotion();
  const stop = () => { cancelAnimationFrame(frame.current); if (!done) progress.set(0); };
  const tick = (now: number) => {
    const next = Math.min(1, (now - start.current) / (reduced ? 80 : 1350));
    progress.set(next);
    if (next === 1) { setDone(true); return; }
    frame.current = requestAnimationFrame(tick);
  };
  const begin = () => { if (done) return; start.current = performance.now(); frame.current = requestAnimationFrame(tick); };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return <div className="hold-demo">
    <button type="button" className="hold-button" disabled={done} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); begin(); }} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) begin(); }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}>
      <motion.span className="hold-fill" style={{ scaleX: reduced ? progress : easedProgress }} aria-hidden="true" />
      <span>{done ? "Confirmed" : "Hold to confirm"}</span>
    </button>
    <span className="micro-feedback" role="status">{done ? "Demo action confirmed" : ""}</span>
    {done && <button className="micro-reset" type="button" onClick={() => { setDone(false); progress.set(0); }}>Reset</button>}
  </div>;
}

export function MagneticDemo() {
  const reduced = useReducedMotion();
  const tx = useMotionValue(0), ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 260, damping: 18, mass: 0.35 });
  const y = useSpring(ty, { stiffness: 260, damping: 18, mass: 0.35 });
  const labelX = useSpring(useMotionValue(0), { stiffness: 330, damping: 19 });
  const labelY = useSpring(useMotionValue(0), { stiffness: 330, damping: 19 });
  return <motion.button type="button" className="micro-magnetic button-primary" style={{ x, y }} onPointerMove={(event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2, dy = event.clientY - box.top - box.height / 2;
    tx.set(dx * 0.12); ty.set(dy * 0.12); labelX.set(dx * 0.2); labelY.set(dy * 0.2);
  }} onPointerLeave={() => { tx.set(0); ty.set(0); labelX.set(0); labelY.set(0); }}><motion.span style={{ x: labelX, y: labelY }}>Come closer <span aria-hidden="true">↗</span></motion.span></motion.button>;
}

const periods = ["Day", "Week", "Month", "Year"];
export function TabPill() {
  const [active, setActive] = useState("Week");
  const reduced = useReducedMotion();
  return <div className="micro-tabs" role="group" aria-label="Time range">
    {periods.map((period) => <button type="button" aria-pressed={active === period} className={active === period ? "active" : ""} key={period} onClick={() => setActive(period)}>
      {active === period && <motion.span layoutId="micro-active-pill" className="micro-tab-pill" animate={reduced ? {} : { scaleX: [1, 1.12, 1] }} style={{ transformOrigin: "left" }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34, scaleX: { duration: 0.32, times: [0, 0.55, 1] } }} />}
      <span>{period}</span>
    </button>)}
  </div>;
}

export function SkeletonHandoff() {
  const [loading, setLoading] = useState(true);
  const container = useRef<HTMLDivElement>(null);
  const inView = useInView(container, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  useEffect(() => { if (!inView) return; if (reduced) { setLoading(false); return; } const timer = window.setTimeout(() => setLoading(false), 2000); return () => window.clearTimeout(timer); }, [inView, reduced]);
  return <div ref={container} className={`handoff ${!inView ? "skeleton" : loading ? "loading" : "loaded"}`} aria-busy={!inView || loading}>
    <div className="handoff-content"><span className="handoff-avatar">RA</span><span><b>Rashed Azizi</b><small>Frontend engineer · Seoul</small></span></div>
    {inView && loading && <motion.div className="handoff-wipe" initial={{ x: "-105%" }} animate={{ x: "105%" }} transition={{ duration: 1.9, ease: "linear" }} aria-hidden="true" />}
    <span className="sr-only" role="status">{!inView || loading ? "Loading profile" : "Profile loaded"}</span>
  </div>;
}

export function UploadMorph() {
  const [state, setState] = useState<"ready" | "uploading" | "done">("ready");
  const reduced = useReducedMotion();
  useEffect(() => { if (state !== "uploading") return; const timer = window.setTimeout(() => setState("done"), reduced ? 0 : 2800); return () => window.clearTimeout(timer); }, [state, reduced]);
  return <motion.button type="button" disabled={state === "uploading"} layout={!reduced} className={`upload-morph ${state}`} onClick={() => setState(state === "ready" ? "uploading" : "ready")} aria-label={state === "uploading" ? "Upload in progress" : state === "done" ? "Upload complete, start another" : "Start demo upload"}>
    <motion.span layout="position">{state === "ready" ? "Upload file" : state === "uploading" ? "Uploading" : <><HiCheck aria-hidden="true" /> Uploaded</>}</motion.span>
    {state === "uploading" && <motion.span className="upload-track" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduced ? 0 : 2.8, ease: "linear" }} />}
    {state === "uploading" && <span className="sr-only" role="status">Demo upload in progress</span>}
  </motion.button>;
}

export function OriginMenu() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [originX, setOriginX] = useState(10);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!menu.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return <div className="origin-menu-wrap"><button ref={trigger} type="button" className="micro-menu-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => { if (trigger.current) setOriginX(trigger.current.getBoundingClientRect().width / 2); setOpen(!open); }}>Actions <span aria-hidden="true">⌄</span></button>
    <AnimatePresence>{open && <motion.div ref={menu} role="group" aria-label="Actions" className="micro-menu" style={{ transformOrigin: `${originX}px 0px` }} initial={{ scale: reduced ? 1 : 0.7, opacity: reduced ? 1 : 0, y: reduced ? 0 : -5 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: reduced ? 1 : 0.8, opacity: 0 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 430, damping: 30 }}>
      <button onClick={() => setOpen(false)}>View details</button><button onClick={() => setOpen(false)}>Copy link</button>
    </motion.div>}</AnimatePresence>}
  </div>;
}

export function SearchExpand() {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const iconButton = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  const close = () => { setOpen(false); requestAnimationFrame(() => iconButton.current?.focus()); };
  return <motion.div className={`micro-search ${open ? "open" : ""}`} animate={{ width: open ? 220 : 42 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 330, damping: 28 }}>
    <button ref={iconButton} type="button" aria-label={open ? "Close search" : "Open search"} aria-expanded={open} onClick={() => open ? close() : setOpen(true)}><HiMagnifyingGlass /></button>
    <input ref={input} aria-label="Search demo" placeholder="Search…" tabIndex={open ? 0 : -1} onKeyDown={(event) => { if (event.key === "Escape") close(); }} />
    {open && <button type="button" className="search-close" aria-label="Close search" onClick={close}><HiXMark /></button>}
  </motion.div>;
}

export function VelocityTilt() {
  const tilt = useMotionValue(0);
  const rotate = useSpring(tilt, { stiffness: 300, damping: 22, mass: 0.35 });
  const last = useRef({ x: 0, time: 0 });
  const reduced = useReducedMotion();
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const time = performance.now(), x = Number(event.target.value);
    const speed = last.current.time ? (x - last.current.x) / Math.max(1, time - last.current.time) : 0;
    last.current = { x, time };
    if (!reduced) tilt.set(Math.max(-18, Math.min(18, speed * 90)));
  };
  const release = () => { tilt.set(0); last.current.time = 0; };
  return <div className="velocity-control"><motion.div className="velocity-bubble" style={{ rotate: reduced ? tilt : rotate }}>Drag me</motion.div><input aria-label="Velocity tilt demo" type="range" min="0" max="100" defaultValue="40" onChange={onChange} onPointerUp={release} onPointerCancel={release} onKeyUp={release} /></div>;
}

export function LiquidHeart() {
  const [liked, setLiked] = useState(false);
  const reduced = useReducedMotion();
  return <button type="button" className={`liquid-heart ${liked ? "liked" : ""}`} aria-pressed={liked} aria-label={liked ? "Remove favorite" : "Add favorite"} onClick={() => setLiked(!liked)}>
    <span className="heart-glass"><HiOutlineHeart className="heart-outline" />{liked && !reduced && <motion.span className="heart-liquid" initial={{ y: "100%", rotate: -4 }} animate={{ y: 0, rotate: [0, 5, -4, 2, 0] }} transition={{ y: { type: "spring", stiffness: 90, damping: 13 }, rotate: { duration: 1.1, times: [0, .28, .52, .75, 1] } }} />}{liked && reduced && <span className="heart-liquid" />}</span>
    <span>{liked ? "Saved" : "Favorite"}</span>
  </button>;
}

export function MicroInteractions() {
  const { t } = useTranslation();
  return <section className="section page-container micro-section" id="interactions">
    <SectionTitle number="07" eyebrow={t("INTERACTION STUDY")} title={<><span className="muted-heading">{t("Small details,")}</span> {t("with feeling.")}</>} description={t("A collection of tactile interface details, built to respond with purpose.")} />
    <div className="micro-grid">
      <DemoCard title="01 · Toggle squash"><SquashToggle /><span className="micro-caption">Stretch on travel, round on landing</span></DemoCard>
      <DemoCard title="02 · Hold to confirm"><HoldToConfirm /></DemoCard>
      <DemoCard title="03 · Magnetic button"><MagneticDemo /></DemoCard>
      <DemoCard title="04 · Tab pill glide"><TabPill /></DemoCard>
      <DemoCard title="05 · Skeleton handoff"><SkeletonHandoff /></DemoCard>
      <DemoCard title="06 · Button to progress"><UploadMorph /><span className="micro-caption">Demo only · no file is sent</span></DemoCard>
      <DemoCard title="07 · Origin-aware menu"><OriginMenu /></DemoCard>
      <DemoCard title="08 · Search expand"><SearchExpand /></DemoCard>
      <DemoCard title="09 · Velocity tilt"><VelocityTilt /></DemoCard>
      <DemoCard title="10 · Liquid heart"><LiquidHeart /></DemoCard>
    </div>
  </section>;
}
