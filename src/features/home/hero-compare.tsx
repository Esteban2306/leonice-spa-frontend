"use client";

import { Pause, Play } from "lucide-react";
import { useState, type RefObject } from "react";

/**
 * Control del cambio de la foto. Solo, el recorrido va y vuelve; en cuanto la persona
 * mueve el control manda ella. Escribe en la sección para no volver a renderizar.
 */
export function HeroCompare({ rootRef }: { rootRef: RefObject<HTMLElement | null> }) {
  const [running, setRunning] = useState(true);

  const take = (percent: number) => {
    const root = rootRef.current;
    if (!root) return;
    root.style.setProperty("--p", String(percent / 100));
    root.dataset.manual = "";
    root.dataset.paused = "";
    setRunning(false);
  };

  const toggle = () => {
    const root = rootRef.current;
    if (!root) return;
    if (running) root.dataset.paused = "";
    else {
      delete root.dataset.paused;
      delete root.dataset.manual;
    }
    setRunning(!running);
  };

  return (
    <div className="hm-compare">
      <button type="button" onClick={toggle} className="hm-pause" aria-label={running ? "Pausar el recorrido" : "Reproducir el recorrido"}>
        {running ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
      </button>
      <span aria-hidden="true">Reseco</span>
      <span className="hm-track">
        <span aria-hidden="true" className="hm-rail">
          <span className="hm-knob" />
        </span>
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={50}
          aria-label="Comparar el cabello reseco con el cabello tratado"
          onChange={(event) => take(Number(event.target.value))}
        />
      </span>
      <span aria-hidden="true">Con brillo</span>
      <small>Imagen ilustrativa</small>
    </div>
  );
}
