"use client";

import { useEffect, useRef } from "react";

/** Dibujos animados de la portada: avión, persona y roedor siguiendo su trayectoria. */
export default function Trayectorias() {
  const arriba = useRef<SVGSVGElement>(null);
  const abajo = useRef<SVGSVGElement>(null);

  // Se detienen si la persona prefiere menos movimiento
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    arriba.current?.pauseAnimations();
    abajo.current?.pauseAnimations();
  }, []);

  // "begin" negativo: al abrir la página los tres ya están en camino
  return (
    <>
      <svg ref={arriba} className="hero-moves hero-moves-top" viewBox="0 0 1200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path id="track-plane" className="track plane" d="M-80 80 C 160 20, 380 15, 600 55 S 980 95, 1290 30" />
        <g className="icon plane">
          <path fill="currentColor" d="M20 0 Q19 -2 14 -2.2 L4 -2.2 L-5 -15 L-9.5 -15 L-4.5 -2.2 L-13 -2.2 L-17 -7.5 L-20 -7.5 L-18 0 L-20 7.5 L-17 7.5 L-13 2.2 L-4.5 2.2 L-9.5 15 L-5 15 L4 2.2 L14 2.2 Q19 2 20 0 Z" />
          <animateMotion dur="22s" begin="-15s" repeatCount="indefinite" rotate="auto"><mpath href="#track-plane" /></animateMotion>
        </g>
      </svg>
      <svg ref={abajo} className="hero-moves hero-moves-bottom" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path id="track-person" className="track person" d="M-60 78 C 200 64, 420 92, 640 74 S 1020 62, 1270 82" />
        <path id="track-rat" className="track rat" d="M-60 140 C 60 112, 140 160, 250 134 S 400 110, 470 138 S 600 160, 690 130 S 820 110, 900 140 S 1080 158, 1270 126" />
        <g className="icon person">
          <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <circle cx="0" cy="-31" r="4.2" fill="currentColor" stroke="none" />
            <path d="M0 -25 L0 -12" />
            <path d="M0 -12 L0 0">
              <animateTransform attributeName="transform" type="rotate" values="-24 0 -12;24 0 -12;-24 0 -12" dur="0.9s" repeatCount="indefinite" />
            </path>
            <path d="M0 -12 L0 0">
              <animateTransform attributeName="transform" type="rotate" values="24 0 -12;-24 0 -12;24 0 -12" dur="0.9s" repeatCount="indefinite" />
            </path>
            <path d="M0 -22 L0 -13">
              <animateTransform attributeName="transform" type="rotate" values="28 0 -22;-28 0 -22;28 0 -22" dur="0.9s" repeatCount="indefinite" />
            </path>
          </g>
          <animateMotion dur="40s" begin="-26s" repeatCount="indefinite"><mpath href="#track-person" /></animateMotion>
        </g>
        <g className="icon rat">
          <g fill="currentColor">
            <path d="M-13 -5 Q-22 -3 -27 -9 Q-30 -12 -33 -10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <ellipse cx="-3" cy="-6.5" rx="11.5" ry="6.5" />
            <path d="M5 -10 Q14 -9 19 -4.5 Q14 -1.5 5 -2.5 Z" />
            <circle cx="7.5" cy="-11.5" r="3.2" />
            <circle cx="12" cy="-6.5" r="1" style={{ fill: "var(--navy)" }} />
            <rect x="-9" y="-1.5" width="2.4" height="3" rx="1" />
            <rect x="1" y="-1.5" width="2.4" height="3" rx="1" />
          </g>
          <animateMotion dur="30s" begin="-9s" repeatCount="indefinite" rotate="auto"><mpath href="#track-rat" /></animateMotion>
        </g>
      </svg>
    </>
  );
}
