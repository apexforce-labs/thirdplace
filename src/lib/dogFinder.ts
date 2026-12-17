import type { Listing } from "@/data/listings";
import { stationBySlug } from "@/data/stations";
import { allRanges, latestHour } from "@/lib/hours";
import { bigDogOk } from "@/lib/dogSeo";
import { hasWifi } from "@/lib/workSeo";

/**
 * 犬と行くのまとめページで「駅・犬の大きさ・席・あるとうれしいもの」を選んで絞り込むための、1店ぶんの短いデータ。
 * どれもお店が出している情報（dog・hours・access・facts）から機械的に読むだけで、書かれていないことは埋めない。
 */
export type DogItem = {
  id: string;
  name: string;
  station: string;
  stationName: string;
  /** 住所の区・市（「目黒区」「町田市」）。読めなければ空 */
  ward: string;
  where: "inside" | "terrace" | "ask";
  whereNote: string;
  menu: boolean;
  parking: "own" | "none" | "unknown";
  /** お店が書いている犬の大きさの上限。3＝大型犬まで、2＝中型犬まで、1＝小型犬まで、null＝記載なし */
  size: 1 | 2 | 3 | null;
  /** 大型犬は店内に入れず、テラスだけと書かれている */
  bigTerraceOnly: boolean;
  /** 店内は小型犬だけと書かれている（中型犬・大型犬はテラス） */
  smallOnlyInside: boolean;
  /** テラス席で犬と座れる（テラス席のみの店と、店内もテラスもOKと書いている店） */
  terraceOk: boolean;
  walk: number | null;
  hours: string;
  /** 22時以降まで開いている日がある */
  late: boolean;
  /** 朝9時までに開く日がある */
  morning: boolean;
  wifi: boolean;
};

/** 犬の大きさの上限を whereNote から読む。「大型犬まで」「大型犬は不可」のような書き方に合わせる */
export function dogSize(l: Listing): DogItem["size"] {
  if (!l.dog) return null;
  if (bigDogOk(l)) return 3;
  const n = l.dog.whereNote;
  if (/中型犬/.test(n)) return 2;
  if (/小型犬/.test(n)) return 1;
  return null;
}

/** 「徒歩約3分」「徒歩13分」などから一番短い徒歩分。書かれていなければ null */
export function walkMin(access: string): number | null {
  const m = [...access.matchAll(/徒歩\s*約?\s*(\d{1,2})\s*分/g)].map((x) => Number(x[1]));
  return m.length ? Math.min(...m) : null;
}

export function dogItems(items: Listing[]): DogItem[] {
  return items
    .filter((l): l is Listing & { dog: NonNullable<Listing["dog"]> } => !!l.dog && l.purposes.includes("dog"))
    .map((l) => {
      const ranges = allRanges(l.hours);
      return {
        id: l.id,
        name: l.name,
        station: l.station,
        stationName: stationBySlug(l.station)?.name ?? "",
        ward: l.address.match(/^東京都(.+?[区市])/)?.[1] ?? "",
        where: l.dog.where,
        whereNote: l.dog.whereNote,
        menu: l.dog.menu,
        parking: l.dog.parking,
        size: dogSize(l),
        bigTerraceOnly: bigDogOk(l) && (l.dog.where === "terrace" || /大型犬[^。]*テラス/.test(l.dog.whereNote)),
        smallOnlyInside: /店内は[^。]*小型犬のみ/.test(l.dog.whereNote),
        terraceOk: l.dog.where === "terrace" || (l.dog.where === "inside" && /テラス|デッキ/.test(l.dog.whereNote) && !/テラス(席)?(は|が)?なく|テラスなし/.test(l.dog.whereNote)),
        walk: walkMin(l.access),
        hours: l.hours,
        late: (latestHour(l.hours) ?? 0) >= 22,
        morning: ranges.some(([s]) => s <= 9 * 60),
        wifi: hasWifi(l),
      };
    });
}

/* ---------- 条件（/dog/ の「条件でえらぶ」と、条件ごとの記事で共通） ---------- */
export type DogSize = 0 | 1 | 2 | 3;
export type DogSeat = "any" | "inside" | "terrace";
export type DogExtra = "menu" | "parking" | "late" | "morning" | "wifi";
export type DogQuery = { st: string; w?: string; size: DogSize; seat: DogSeat; x: DogExtra[] };
export const EMPTY_QUERY: DogQuery = { st: "", size: 0, seat: "any", x: [] };
export const DOG_EXTRAS: { k: DogExtra; label: string }[] = [
  { k: "menu", label: "犬用メニュー" },
  { k: "parking", label: "駐車場" },
  { k: "late", label: "22時以降も" },
  { k: "morning", label: "朝9時前から" },
  { k: "wifi", label: "Wi-Fi" },
];

/** ?st=&size=&seat=&x= を読む（URL・記事の設定で共通） */
export function parseDogQuery(qs: string): DogQuery {
  const q = new URLSearchParams(qs);
  const size = Number(q.get("size"));
  const seat = q.get("seat");
  return {
    st: q.get("st") ?? "",
    w: q.get("w") ?? "",
    size: (size >= 1 && size <= 3 ? size : 0) as DogSize,
    seat: seat === "inside" || seat === "terrace" ? seat : "any",
    x: (q.get("x") ?? "").split(",").filter((k): k is DogExtra => DOG_EXTRAS.some((e) => e.k === k)),
  };
}
export function dogQueryString(s: DogQuery) {
  const q = new URLSearchParams();
  if (s.st) q.set("st", s.st);
  if (s.w) q.set("w", s.w);
  if (s.size) q.set("size", String(s.size));
  if (s.seat !== "any") q.set("seat", s.seat);
  if (s.x.length) q.set("x", s.x.join(","));
  return q.toString().replace(/%2C/g, ",");
}

export function matchDog(d: DogItem, s: DogQuery) {
  if (s.st && d.station !== s.st) return false;
  if (s.w && d.ward !== s.w) return false;
  if (s.size === 3 && (d.size !== 3 || (s.seat === "inside" && d.bigTerraceOnly))) return false;
  if (s.size === 2 && d.size !== null && d.size < 2) return false;
  if (s.size >= 2 && s.seat === "inside" && d.smallOnlyInside) return false;
  if (s.seat === "inside" && d.where !== "inside") return false;
  if (s.seat === "terrace" && !d.terraceOk) return false;
  for (const k of s.x) {
    if (k === "menu" && !d.menu) return false;
    if (k === "parking" && d.parking !== "own") return false;
    if (k === "late" && !d.late) return false;
    if (k === "morning" && !d.morning) return false;
    if (k === "wifi" && !d.wifi) return false;
  }
  return true;
}

/**
 * 条件ひとつだけの記事。/dog/ でその条件だけを選んだときに「この条件のまとめ記事」として出し、
 * 記事からは同じ条件を選んだ /dog/ に戻れるようにする（どちらも同じ query で結ぶ）
 */
export const DOG_AXIS_ARTICLES: { q: string; slug: string; label: string }[] = [
  { q: "seat=inside", slug: "dog-inside-cafe-tokyo", label: "犬と店内に入れるカフェ" },
  { q: "seat=terrace", slug: "dog-terrace-cafe-tokyo", label: "犬とテラス席で過ごせるカフェ" },
  { q: "size=3", slug: "large-dog-cafe-tokyo", label: "大型犬と入れるカフェ" },
  { q: "size=3&seat=inside", slug: "large-dog-cafe-tokyo", label: "大型犬と店内に入れるカフェ" },
  { q: "size=3&seat=terrace", slug: "large-dog-terrace-cafe-tokyo", label: "大型犬とテラス席で過ごせるカフェ" },
  { q: "x=menu", slug: "dog-menu-cafe-tokyo", label: "犬用メニューがあるカフェ" },
  { q: "x=parking", slug: "dog-cafe-parking-tokyo", label: "駐車場がある犬連れOKのカフェ" },
  { q: "seat=terrace&x=parking", slug: "parking-dog-terrace-cafe-tokyo", label: "車で行ける、犬とテラス席で過ごせるカフェ" },
  { q: "x=late", slug: "night-dog-cafe-tokyo", label: "夜も犬と入れるカフェ・ごはん" },
  { q: "seat=inside&x=late", slug: "night-dog-cafe-tokyo", label: "夜も犬と店内に入れるカフェ・ごはん" },
  { q: "x=morning", slug: "morning-dog-cafe-tokyo", label: "朝から犬と入れるカフェ" },
  { q: "seat=inside&x=morning", slug: "morning-dog-cafe-tokyo", label: "朝から犬と店内に入れるカフェ" },
  { q: "x=wifi", slug: "dog-cafe-wifi-tokyo", label: "犬連れで作業できるカフェ（Wi-Fiあり）" },
];

/** 区・市ごとの記事。/dog/?w=目黒区 のときに出す */
export const DOG_WARD_ARTICLES: Record<string, string> = {
  目黒区: "meguro-dog-friendly-cafe",
  世田谷区: "setagaya-dog-friendly-cafe",
  江東区: "koto-dog-friendly-cafe",
  足立区: "adachi-dog-friendly-cafe",
  渋谷区: "shibuya-ward-dog-friendly-cafe",
};
