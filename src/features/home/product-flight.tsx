"use client";

import { useEffect, useRef } from "react";

import { containBox, flightFrame, flightProgress, type Box } from "./flight";

import "./product-flight.css";

// Aterriza cuando la sección está a punto de quedar arriba. Los saltos del menú la dejan a
// 88 px, así que ahí el producto ya está puesto.
const LANDS_AT = 100;

// Lo que se ve de una imagen: su caja sin el relleno, ajustada a sus proporciones.
function visibleBox(image: HTMLImageElement, natural: HTMLImageElement): Box {
  const rect = image.getBoundingClientRect();
  const style = getComputedStyle(image);
  const pad = (side: string) => parseFloat(style.getPropertyValue(`padding-${side}`)) || 0;
  const box = {
    x: rect.left + pad("left"),
    y: rect.top + pad("top"),
    width: rect.width - pad("left") - pad("right"),
    height: rect.height - pad("top") - pad("bottom"),
  };
  const alignY = parseFloat(style.objectPosition.split(" ")[1] ?? "50") / 100;
  return containBox(box, natural.naturalWidth, natural.naturalHeight, alignY);
}

interface Route {
  start: number;
  end: number;
  from: Box;
  to: Box;
  /** Esquina de la caja respecto a la que se posiciona el viajero, en coordenadas de página. */
  originX: number;
  originY: number;
  bottle: HTMLElement;
  source: HTMLImageElement;
  target: HTMLImageElement;
}

// Mide el viaje una sola vez. Todo queda relativo a los escenarios que luego se fijan, así
// que no cambia aunque el estante de productos ya esté fijado o corrido de lado.
function measure(productId: string, flyer: HTMLElement): Route | null {
  const stage = document.querySelector<HTMLElement>(".rt-stage");
  const landing = document.querySelector<HTMLElement>("[data-flight-stage]");
  const bottle = stage?.querySelector<HTMLElement>(`[data-product="${productId}"]`);
  const source = bottle?.querySelector("img");
  const item = landing?.querySelector<HTMLElement>(`[data-product="${productId}"]`);
  const target = item?.querySelector<HTMLImageElement>("[data-product-card] img");
  const track = stage?.parentElement;
  const section = landing?.closest("section");
  const shelf = item?.parentElement;
  if (!stage || !landing || !bottle || !source || !target || !track || !section || !shelf) return null;
  if (!source.naturalWidth) return null;

  const stageTop = stage.getBoundingClientRect().top;
  const from = visibleBox(source, source);
  const to = visibleBox(target, source);
  const frame = landing.getBoundingClientRect();
  const parent = (flyer.offsetParent ?? document.body).getBoundingClientRect();
  return {
    originX: parent.left + window.scrollX,
    originY: parent.top + window.scrollY,
    start: track.getBoundingClientRect().bottom + window.scrollY - window.innerHeight,
    end: section.getBoundingClientRect().top + window.scrollY - LANDS_AT,
    from: { ...from, y: from.y - stageTop },
    to: { ...to, x: to.x - shelf.getBoundingClientRect().left + frame.left, y: to.y - frame.top + LANDS_AT },
    bottle,
    source,
    target,
  };
}

/**
 * Al terminar el ritual, el producto sale de su estante y viaja con el scroll hasta su
 * casilla en la sección de productos. Sin «reducir movimiento»; si falta alguna pieza,
 * no hace nada y todo se ve en su sitio.
 */
export function ProductFlight({ productId }: { productId: string }) {
  const flyerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const flyer = flyerRef.current;
    if (!flyer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // La copia que viaja se crea aquí: así el HTML nunca lleva una imagen sin origen.
    const copy = document.createElement("img");
    copy.alt = "";
    copy.decoding = "sync";
    flyer.append(copy);

    let route: Route | null = null;
    let frame = 0;
    let sharp = false;
    let bottle: HTMLElement | null = null;
    let target: HTMLImageElement | null = null;

    // La versión grande se descarga y decodifica aparte; mientras, viaja la del estante.
    // Así nunca queda un cuadro en blanco por cambiar de imagen a medio camino.
    const sharpen = ({ target: card, to }: Route) => {
      if (sharp || !card.srcset) return;
      sharp = true;
      card.loading = "eager";
      const large = new Image();
      large.sizes = `${Math.round(to.width)}px`;
      large.srcset = card.srcset;
      large.decode().then(
        () => (copy.src = large.currentSrc),
        () => {},
      );
    };

    const paint = () => {
      frame = 0;
      if (!route || !route.target.isConnected || !route.bottle.isConnected) {
        route = measure(productId, flyer);
        if (!route) return;
        if (!copy.getAttribute("src")) copy.src = route.source.currentSrc;
        flyer.style.width = `${route.to.width}px`;
        flyer.style.height = `${route.to.height}px`;
        sharpen(route);
      }
      bottle = route.bottle;
      target = route.target;
      // Sin inercia: el punto del recorrido es exactamente el que marca el scroll.
      const progress = flightProgress(window.scrollY, route.start, route.end);

      // Si la copia aún no está lista, el envase se queda en su estante: nada desaparece.
      const ready = copy.complete && copy.naturalWidth > 0;
      const flying = ready && progress > 0 && progress < 1;
      bottle.style.visibility = flying ? "hidden" : "";
      target.style.visibility = ready && progress < 1 ? "hidden" : "";
      flyer.style.visibility = flying ? "visible" : "hidden";
      if (flying) {
        const { centerX, centerY, scale, rotate } = flightFrame(progress, route.from, route.to);
        // El límite: la posición es de la página, siempre entre el estante y la casilla. Si el
        // navegador se atrasa en un scroll brusco, el producto se va con la página en vez de
        // quedarse clavado en la pantalla, por debajo de su casilla.
        const scrollAt = route.start + progress * (route.end - route.start);
        const x = centerX - route.to.width / 2 + window.scrollX - route.originX;
        const y = centerY - route.to.height / 2 + scrollAt - route.originY;
        flyer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotate.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }
      if (!ready) frame = requestAnimationFrame(paint);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    // Si cambia el tamaño de algo, se vuelve a medir.
    const remeasure = () => {
      route = null;
      wake();
    };

    const resized = new ResizeObserver(remeasure);
    resized.observe(document.body);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    // Las imágenes y las medidas pueden llegar después del primer cuadro.
    const settle = window.setTimeout(remeasure, 1200);
    wake();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      resized.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      copy.remove();
      if (bottle) bottle.style.visibility = "";
      if (target) target.style.visibility = "";
    };
  }, [productId]);

  return <div ref={flyerRef} aria-hidden="true" className="pf-flyer" />;
}
