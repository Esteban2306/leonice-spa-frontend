// Herramientas del spa dibujadas a línea: verde de la marca con un filo claro.
const INK = "#062112";
const LIGHT = "#e0bc87";
const CREAM = "#fdf8f1";

export type ToolId = "lens" | "straight" | "hydrated" | "cut";

/** Icono pequeño para el selector. */
export function ToolIcon({ tool }: { tool: ToolId }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden="true">
      {tool === "lens" && (
        <>
          <circle cx="10" cy="10" r="6.5" />
          <path d="m15 15 6 6M7.5 9a3 3 0 0 1 2.5-2" />
        </>
      )}
      {tool === "straight" && <path d="M3 8.5h13l5 2.5-5 .5H3zM3 15.5h13l5-2.5-5-.5H3zM6 8.5v-1M6 15.5v1" />}
      {tool === "hydrated" && <path d="M12 3c3.6 4.6 6 8 6 11.2a6 6 0 0 1-12 0C6 11 8.400 7.600 12 3ZM9.500 14.500a2.600 2.600 0 0 0 2.200 2.600" />}
      {tool === "cut" && (
        <>
          <circle cx="6" cy="6.500" r="2.800" />
          <circle cx="6" cy="17.500" r="2.800" />
          <path d="M8.300 8 21 17M8.300 16 21 7" />
        </>
      )}
    </svg>
  );
}

/** La herramienta grande que recorre el mechón. Cada dibujo se centra en su punto de trabajo. */
export function ToolArt({ tool }: { tool: ToolId }) {
  if (tool === "straight") {
    return (
      <svg viewBox="0 0 360 70" className="ha-art ha-art-iron" aria-hidden="true">
        {[8, 40].map((y) => (
          <g key={y}>
            <rect x="24" y={y} width="232" height="22" rx="11" fill={INK} />
            <rect x="36" y={y === 8 ? 26 : 40} width="200" height="4" rx="2" fill={LIGHT} />
            <path d={`M38 ${y + 6}h196`} stroke={CREAM} strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ))}
        <path d="M250 8c40 0 62 14 98 17v20c-36 3-58 17-98 17v-22Z" fill={INK} />
        <path d="M268 20c28 3 46 10 70 12" stroke={LIGHT} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (tool === "hydrated") {
    return (
      <svg viewBox="0 0 80 150" className="ha-art ha-art-drop" aria-hidden="true">
        <rect x="27" y="4" width="26" height="30" rx="13" fill={INK} />
        <rect x="22" y="32" width="36" height="12" rx="4" fill={LIGHT} />
        <path d="M31 44h18v48l-6 20h-6l-6-20Z" fill={CREAM} stroke={INK} strokeWidth="4" />
        <path d="M34 66h12v26l-4 14h-4l-4-14Z" fill={LIGHT} />
        <path d="M40 118c6 8 9 13 9 18a9 9 0 0 1-18 0c0-5 3-10 9-18Z" fill={LIGHT} stroke={CREAM} strokeWidth="1.5" />
      </svg>
    );
  }
  if (tool === "cut") {
    return (
      <svg viewBox="0 0 170 90" className="ha-art ha-art-scissors" aria-hidden="true">
        <path d="M4 44 100 38l8 9Z" fill={CREAM} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M4 46 100 52l8-9Z" fill={CREAM} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M104 45c14-12 22-22 32-24M104 45c14 12 22 22 32 24" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="146" cy="20" r="14" fill="none" stroke={INK} strokeWidth="7" />
        <circle cx="146" cy="70" r="14" fill="none" stroke={INK} strokeWidth="7" />
        <circle cx="104" cy="45" r="4" fill={LIGHT} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 220" className="ha-art ha-art-lens" aria-hidden="true">
      <circle cx="90" cy="90" r="82" fill="none" stroke={INK} strokeWidth="9" />
      <circle cx="90" cy="90" r="75" fill="none" stroke={LIGHT} strokeWidth="2" />
      <path d="M40 66a56 56 0 0 1 34-30" stroke={CREAM} strokeWidth="4" strokeLinecap="round" fill="none" strokeOpacity="0.8" />
      <path d="m150 150 56 56" stroke={INK} strokeWidth="17" strokeLinecap="round" />
    </svg>
  );
}
