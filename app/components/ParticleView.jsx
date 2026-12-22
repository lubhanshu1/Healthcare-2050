"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Chrome";

const fallback = { human: "human", twin: "twin", earth: "globe", moon: "globe", mars: "globe",
  atom: "atom", swarm: "swarm", brain: "atom", dna: "human" };

export default function ParticleView({ mode = "human", label = "3D particle model", intensity = 0.5 }) {
  const surface = useRef(null);
  const engine = useRef(null);
  const [playing, setPlaying] = useState(null);
  const [loadedMode, setLoadedMode] = useState("");
  const available = loadedMode === mode;
  const portrait = mode === "human" || mode === "twin";
  const src = "/particles/" + fallback[mode] + ".jpg";

  useEffect(() => {
    const host = surface.current;
    if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
    let disposed = false, destroy;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./particle-engine").then(async ({mount}) => {
        if (disposed) return;
        const controller = await mount(host, mode, portrait ? src : null, () => disposed);
        if (!controller) return;
        if (disposed) { controller.destroy(); return; }
        destroy = controller.destroy;
        engine.current = controller;
        setLoadedMode(mode);
      }).catch(() => { if (!disposed) setLoadedMode(""); });
    }, {rootMargin: "100px"});
    observer.observe(host);
    return () => {
      disposed = true;
      observer.disconnect();
      destroy?.();
      engine.current = null;
    };
  }, [mode, portrait, src]);
  useEffect(() => {
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const enabled = playing ?? !pref.matches;
      if (engine.current) engine.current.update(enabled, intensity);
      surface.current?.setAttribute("data-playing", String(enabled));
    };
    sync();
    pref.addEventListener("change", sync);
    return () => pref.removeEventListener("change", sync);
  }, [available, playing, intensity, mode]);

  function control(action) {
    if (action === "toggle") setPlaying(surface.current.dataset.playing !== "true");
    else engine.current?.command(action);
  }
  function onKey(event) {
    const keys = {ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down","+":"in","=":"in","-":"out",Home:"reset"," ":"toggle"};
    if (keys[event.key]) { event.preventDefault(); control(keys[event.key]); }
  }
  return <div className={"particles scene-" + mode} data-kind={portrait ? "portrait" : "model"}>
    <div className="particle-surface" ref={surface} role="img" tabIndex={available ? 0 : undefined}
      onKeyDown={onKey} aria-label={label + (available ? ". Drag or use arrow keys to rotate, plus and minus to zoom, Home to reset." : "")}
      style={{backgroundImage: "url(" + src + ")"}} />
    {available && <div className="scene-controls" role="group" aria-label="Particle controls">
      <button aria-label="Pause animation" className="when-running" onClick={() => control("toggle")} type="button"><Icon name="pause"/></button>
      <button aria-label="Play animation" className="when-still" onClick={() => control("toggle")} type="button"><Icon name="play"/></button>
      {!portrait && <><button aria-label="Zoom out" onClick={() => control("out")} type="button"><Icon name="minus"/></button>
        <button aria-label="Zoom in" onClick={() => control("in")} type="button"><Icon name="zoom"/></button></>}
      <button aria-label="Reset view" onClick={() => control("reset")} type="button"><Icon name="reset"/></button>
    </div>}
  </div>;
}
