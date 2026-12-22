import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { formatDuration, formatThousandsCop } from "@/src/features/landing/lib/format";

export interface HeroCard {
  id: string;
  name: string;
  href: string;
  priceFromThousands: number;
  durationMinutes: number;
  /** Foto real del procedimiento; sin ella la tarjeta va solo con texto. */
  thumb: string | null;
}

export function HeroCards({ cards }: { cards: HeroCard[] }) {
  if (!cards.length) return null;
  // Fotos en todas o en ninguna: una sola con foto se ve como un hueco en las demás.
  const withThumbs = cards.every((card) => card.thumb);
  return (
    <ul className="hm-cards" aria-label="Procedimientos destacados">
      {cards.map((card) => {
        const detail = [
          card.priceFromThousands > 0 && `Desde ${formatThousandsCop(card.priceFromThousands)}`,
          card.durationMinutes > 0 && formatDuration(card.durationMinutes),
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <li key={card.id}>
            <Link href={card.href} className="hm-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {withThumbs && <img src={card.thumb ?? ""} alt="" loading="lazy" decoding="async" />}
              <span className="hm-card-text">
                <strong>{card.name}</strong>
                {detail && <span>{detail}</span>}
              </span>
              <ArrowUpRight className="hm-card-go size-4" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
