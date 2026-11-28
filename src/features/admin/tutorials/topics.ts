export type TutorialTopic =
  | "orders"
  | "promotions"
  | "events"
  | "campaigns"
  | "automatic"
  | "testimonials"
  | "settings";

export interface TutorialStep {
  /** Id of the screenshot in public/tutorials and shots.json. */
  shot: string;
  title: string;
  text: string;
}

export interface Tutorial {
  title: string;
  steps: readonly TutorialStep[];
}

// The screenshots are regenerated with scripts/tutorials/capture.mjs.
export const TUTORIALS: Record<TutorialTopic, Tutorial> = {
  orders: {
    title: "Cómo atender un pedido",
    steps: [
      {
        shot: "orders-1",
        title: "Mira los que faltan por verificar",
        text: "Los pedidos llegan solos desde WhatsApp. Toca «Por verificar» para ver los nuevos.",
      },
      {
        shot: "orders-2",
        title: "Revisa el comprobante",
        text: "Abre la foto y confirma que el valor pagado coincide con el total.",
      },
      {
        shot: "orders-3",
        title: "Verifica y avisa",
        text: "Toca «Verificar». A la clienta le llega el aviso y el pedido pasa a «Por entregar».",
      },
      {
        shot: "orders-4",
        title: "Marca la entrega",
        text: "Cuando ya lo tenga, búscalo en «Por entregar» y toca «Entregado».",
      },
    ],
  },
  promotions: {
    title: "Cómo crear una promoción",
    steps: [
      {
        shot: "promotions-1",
        title: "Toca «Nueva promoción»",
        text: "El botón está en la parte de arriba de la página.",
      },
      {
        shot: "promotions-2",
        title: "Elige a qué se aplica",
        text: "Una categoría completa o un solo servicio o producto. Después toca «Continuar».",
      },
      {
        shot: "promotions-3",
        title: "Ponle nombre y descuento",
        text: "Escribe un nombre fácil de reconocer y el porcentaje.",
      },
      {
        shot: "promotions-4",
        title: "Elige las fechas",
        text: "Desde qué día y hasta qué día vale el descuento.",
      },
      {
        shot: "promotions-5",
        title: "Revisa y crea",
        text: "Si todo está bien, toca «Crear promoción».",
      },
    ],
  },
  events: {
    title: "Cómo crear un evento",
    steps: [
      {
        shot: "events-1",
        title: "Toca «Nuevo evento»",
        text: "El botón está en la parte de arriba de la página.",
      },
      {
        shot: "events-2",
        title: "Nombre y cómo participar",
        text: "Lo que escribas aquí es lo que el asistente le cuenta a las clientas.",
      },
      {
        shot: "events-3",
        title: "Fechas",
        text: "Mientras el evento esté dentro de estas fechas, está vigente.",
      },
      {
        shot: "events-4",
        title: "Premios y boletas",
        text: "Si entregas boletas, cada visita completada participa en el sorteo.",
      },
      {
        shot: "events-5",
        title: "Revisa y crea",
        text: "Toca «Crear evento» para publicarlo.",
      },
    ],
  },
  campaigns: {
    title: "Cómo enviar una campaña",
    steps: [
      {
        shot: "campaigns-1",
        title: "Toca «Nueva campaña»",
        text: "Una campaña es un mismo mensaje para varias clientas.",
      },
      {
        shot: "campaigns-2",
        title: "Elige el mensaje",
        text: "Ponle un nombre para reconocerla y escoge qué se va a enviar.",
      },
      {
        shot: "campaigns-3",
        title: "Elige a quiénes",
        text: "Marca el grupo de clientas. Abajo verás cuántas la recibirán.",
      },
      {
        shot: "campaigns-4",
        title: "Elige cuándo",
        text: "El ritmo «Equilibrado» es el recomendado para cuidar el número.",
      },
      {
        shot: "campaigns-5",
        title: "Revisa y lanza",
        text: "Toca «Revisar y lanzar». Puedes pausarla cuando quieras.",
      },
    ],
  },
  automatic: {
    title: "Mensajes automáticos",
    steps: [
      {
        shot: "automatic-1",
        title: "Qué son",
        text: "Mensajes que salen solos después de una cita. Están en la pestaña «Mensajes automáticos».",
      },
      {
        shot: "automatic-2",
        title: "Agrega una regla",
        text: "Primero elige la categoría o el tratamiento. Luego, a cuántos días y con qué mensaje se le escribe.",
      },
    ],
  },
  testimonials: {
    title: "Cómo publicar un testimonio",
    steps: [
      {
        shot: "testimonials-1",
        title: "Toca «Nuevo testimonio»",
        text: "Pide primero el permiso de la clienta.",
      },
      {
        shot: "testimonials-2",
        title: "Quién y qué se hizo",
        text: "Usa sus iniciales y el nombre del tratamiento.",
      },
      {
        shot: "testimonials-3",
        title: "Lo que dijo",
        text: "Copia su frase tal como la dijo.",
      },
      {
        shot: "testimonials-4",
        title: "Fotos de antes y después",
        text: "Son opcionales y puedes subirlas más tarde.",
      },
      {
        shot: "testimonials-5",
        title: "Permiso y publicar",
        text: "Marca que la clienta autorizó y toca «Crear testimonio».",
      },
    ],
  },
  settings: {
    title: "Cómo usar Ajustes",
    steps: [
      {
        shot: "settings-1",
        title: "Quién recibe los avisos",
        text: "Estas personas reciben un WhatsApp cuando pasa algo importante. El interruptor las activa o las pausa.",
      },
      {
        shot: "settings-2",
        title: "Agrega a alguien",
        text: "Toca «Agregar persona».",
      },
      {
        shot: "settings-3",
        title: "Nombre y WhatsApp",
        text: "El número no se puede cambiar después: revísalo bien.",
      },
      {
        shot: "settings-4",
        title: "Tu contraseña",
        text: "Más abajo puedes cambiar la contraseña con la que entras.",
      },
    ],
  },
};
