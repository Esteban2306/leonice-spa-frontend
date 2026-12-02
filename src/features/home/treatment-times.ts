/** Filtros por tiempo disponible, a partir de la duración mínima de cada tratamiento. */
export const TIME_FILTERS = [
  { id: "todos", label: "Todos", fits: () => true },
  { id: "corto", label: "Hasta 1 h", fits: (minutes: number) => minutes <= 60 },
  { id: "medio", label: "Hasta 2 h", fits: (minutes: number) => minutes > 60 && minutes <= 120 },
  { id: "largo", label: "Más de 2 h", fits: (minutes: number) => minutes > 120 },
] as const;

export type TimeFilterId = (typeof TIME_FILTERS)[number]["id"];

export const byTime = <T extends { durationMinutes: number }>(items: T[], id: TimeFilterId): T[] => {
  const filter = TIME_FILTERS.find((item) => item.id === id) ?? TIME_FILTERS[0];
  return items.filter((item) => filter.fits(item.durationMinutes));
};

/** Medias horas encendidas en el medidor de tiempo. */
export const halfHours = (minutes: number): number => Math.max(1, Math.ceil(minutes / 30));
