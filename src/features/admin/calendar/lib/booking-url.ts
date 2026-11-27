/** El agendado es un modal que se abre sobre la página actual; vive en la dirección. */
export const BOOKING_PARAM = "agendar";
export const BOOKING_STEP_PARAM = "paso";
export const BOOKING_CLIENT_PARAM = "agendarCliente";

function toHref(pathname: string, params: URLSearchParams): string {
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function closeBookingHref(pathname: string, search = ""): string {
  const params = new URLSearchParams(search);
  [BOOKING_PARAM, BOOKING_STEP_PARAM, BOOKING_CLIENT_PARAM].forEach((name) =>
    params.delete(name),
  );
  return toHref(pathname, params);
}

export function openBookingHref(
  pathname: string,
  search = "",
  { clientId, step }: { clientId?: string | null; step?: string } = {},
): string {
  const params = new URLSearchParams(
    closeBookingHref("", search).replace(/^\?/, ""),
  );
  params.set(BOOKING_PARAM, "1");
  if (step) params.set(BOOKING_STEP_PARAM, step);
  if (clientId) params.set(BOOKING_CLIENT_PARAM, clientId);
  return toHref(pathname, params);
}
