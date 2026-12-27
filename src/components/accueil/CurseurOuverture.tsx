"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { positionAuClavier } from "@/components/simulation/curseur-clavier";

/**
 * L'avant / après de l'ouverture : on passe de l'un à l'autre en faisant glisser le pouce n'importe où sur la photo.
 * `touch-action: pan-y` : un geste vertical fait défiler la page, un geste horizontal déplace le curseur. Le mouvement est
 * relatif au point de départ : poser le doigt pour défiler ne fait pas sauter l'image. À la souris, pareil ; au clavier,
 * la poignée (`curseur-clavier`). Les deux images sont rendues par le serveur (`avant`, `apres`).
 */
export function CurseurOuverture({ avant, apres }: { avant: ReactNode; apres: ReactNode }) {
  const [position, setPosition] = useState(50);
  const geste = useRef<{ x: number; depart: number; largeur: number } | null>(null);

  const finir = () => {
    geste.current = null;
  };

  return (
    <div
      className="absolute inset-0 cursor-ew-resize touch-pan-y select-none"
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        geste.current = { x: e.clientX, depart: position, largeur: e.currentTarget.clientWidth || 1 };
      }}
      onPointerMove={(e) => {
        const g = geste.current;
        if (g && e.isPrimary) setPosition(Math.min(100, Math.max(0, g.depart + ((e.clientX - g.x) / g.largeur) * 100)));
      }}
      onPointerUp={finir}
      onPointerCancel={finir}
    >
      {apres}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        {avant}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-blanc" style={{ left: `${position}%` }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label="Comparer avant et après"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={position < 15 ? "Après" : position > 85 ? "Avant" : "Moitié avant, moitié après"}
        onKeyDown={(e) => {
          const suivante = positionAuClavier(e.key, position);
          if (suivante === null) return;
          e.preventDefault();
          setPosition(suivante);
        }}
        className="absolute top-[58%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blanc text-encre md:top-[30%]"
        style={{ left: `${position}%` }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m9 18-6-6 6-6" />
          <path d="m15 6 6 6-6 6" />
        </svg>
      </div>
    </div>
  );
}
