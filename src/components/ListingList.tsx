import Link from "next/link";
import type { Listing } from "@/data/listings";
import { dogMenuText, dogParkingText } from "@/lib/dog";
import { DogBadge, IndieTag, KeyChips } from "@/components/KeyInfo";
import { isIndie, powerInfo, wifiInfo } from "@/lib/keyinfo";

const KIND: Record<Listing["kind"], string> = { cafe: "カフェ", lounge: "ラウンジ", coworking: "コワーキング" };

export function ListingList({ items, start = 0, mode = "work" }: { items: Listing[]; start?: number; mode?: "work" | "dog" }) {
  if (items.length === 0) {
    return (
      <p className="empty">
        この駅のお店はまだ調査中です。<Link href="/submit/">知っているお店を教えてください</Link>。
      </p>
    );
  }
  return (
    <ol className="listing-grid">
      {items.map((l, i) => {
        const showDog = mode === "dog" && l.dog;
        return (
          <li
            key={l.id}
            data-power={powerInfo(l).level}
            data-wifi={wifiInfo(l).level}
            data-indie={isIndie(l) ? "1" : "0"}
          >
            <Link href={`/place/${l.id}/`} className="listing-card" id={`listing-${l.id}`}>
              <span className="listing-no" aria-hidden>{start + i + 1}</span>
              <h3>{l.name}</h3>
              <p className="sub"><IndieTag l={l} />{KIND[l.kind]}・{l.access}</p>
              {showDog ? (
                <>
                  <div className="dog-line">
                    <DogBadge d={l.dog!} />
                    <span className="dog-note">{l.dog!.whereNote}</span>
                  </div>
                  <ul className="facts">
                    <li><b>犬ごはん</b>{dogMenuText(l.dog!)}</li>
                    <li><b>駐車場</b>{dogParkingText(l.dog!)}</li>
                    <li><b>営業</b>{l.hours}</li>
                  </ul>
                </>
              ) : (
                <>
                  <KeyChips l={l} />
                  <p className="hours-line"><b>営業</b>{l.hours}</p>
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
