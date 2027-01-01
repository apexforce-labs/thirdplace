import Link from "next/link";
import { isSponsored, type Listing } from "@/data/listings";
import { dogMenuText, dogParkingText } from "@/lib/dog";
import { DogWelcomePaws, DogWhereBadge } from "./DogWhere";
import { IndieTag, KeyChips } from "@/components/KeyInfo";
import { isIndie, powerInfo, wifiInfo } from "@/lib/keyinfo";
import { encodeWeek, listingWeek } from "@/lib/hours";
import { encodeHoliday, holidayFor } from "@/data/holidayHours";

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
        // 犬のページ、または作業向けでないお店は犬の情報を、それ以外は電源・Wi-Fi・時間制限のチップを出す
        const dogView = !!l.dog && (mode === "dog" || !l.purposes.includes("work"));
        const hol = holidayFor(l.id);
        return (
          <li
            key={l.id}
            data-power={powerInfo(l).level}
            data-wifi={wifiInfo(l).level}
            data-indie={isIndie(l) ? "1" : "0"}
            data-week={encodeWeek(listingWeek(l)) || undefined}
            data-hol={encodeHoliday(l.id)}
          >
            <Link href={`/place/${l.id}/`} className={`listing-card${l.dog ? ` is-dog dog-${l.dog.where}` : ""}`} id={`listing-${l.id}`}>
              <span className="listing-no" aria-hidden>{start + i + 1}</span>
              {l.dog && (
                <span className="dog-where-row">
                  <DogWhereBadge where={l.dog.where} />
                  <DogWelcomePaws dog={l.dog} />
                  <span className="dog-where-note">{l.dog.whereNote}</span>
                </span>
              )}
              <h3>{isSponsored(l) && <span className="pr-label" title="掲載料をいただいているお店です">PR</span>}{l.name}</h3>
              <p className="sub"><IndieTag l={l} />{KIND[l.kind]}・{l.access}</p>
              {dogView ? (
                <ul className="facts">
                  <li><b>営業</b>{l.hours}<span className="open-pill" /></li>
                  <li><b>犬ごはん</b>{dogMenuText(l.dog!)}</li>
                  <li><b>駐車場</b>{dogParkingText(l.dog!)}</li>
                  {hol && <li className="hol-line"><b>年末年始</b>{hol.summary}</li>}
                </ul>
              ) : (
                <>
                  <KeyChips l={l} />
                  <p className="hours-line"><b>営業</b>{l.hours}<span className="open-pill" /></p>
                  {hol && <p className="hours-line hol-line"><b>年末年始</b>{hol.summary}</p>}
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
