import { allPicks } from "@/lib/topPicks";

// トップの「◯◯で◯◯したい。」で駅や目的を変えたときに読むデータ。ビルド時に作る静的ファイル
export const dynamic = "force-static";
export function GET() {
  return Response.json(allPicks());
}
