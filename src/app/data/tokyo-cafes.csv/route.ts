import { cafeStats } from "@/lib/cafeStats";

export const dynamic = "force-static";

/** 駅ごとの集計（店ごとのデータは出さない）。引用・二次利用は出典リンクを条件に自由（CC BY 4.0） */
export function GET() {
  const s = cafeStats();
  const rows = [
    ["purpose", "station", "shops", "power_stated", "wifi_stated", "power_and_wifi", "open_after_22", "dog_inside_ok", "dog_terrace_only", "large_dog_ok"],
    ...s.stationRows.map((r) => ["work", r.name, r.n, r.power, r.wifi, r.both, r.late, "", "", ""]),
    ...s.dogRows.map((r) => ["dog", r.name, r.n, "", "", "", "", r.inside, r.terrace, r.big]),
  ];
  const csv = "\uFEFF" + rows.map((r) => r.join(",")).join("\n") + "\n";
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
}
