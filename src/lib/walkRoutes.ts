import data from "@/data/walkRoutes.json";

/** 駅の出入口からお店までの徒歩ルート（scripts/build-walk-routes.mjs で前もって計算したもの） */
export type WalkRoute = {
  /** 出発する出口の名前（「東口」「40番出口」など）。アクセス文に書かれていないときは空 */
  from: string;
  /** 経路の長さ（m、10m単位） */
  m: number;
  /** [経度, 緯度] の並び。最初が駅の出入口、最後がお店 */
  coords: [number, number][];
};

const routes = data as unknown as Record<string, WalkRoute | null>;

export const walkRouteFor = (id: string): WalkRoute | null => routes[id] ?? null;

/** 80m＝1分（不動産広告と同じ目安）で、徒歩の分数にする */
export const walkMinutes = (m: number) => Math.max(1, Math.ceil(m / 80));

/** Googleマップの徒歩ルート案内を開くURL */
export const googleWalkUrl = (to: { lat: number; lng: number }, from?: { lat: number; lng: number }) =>
  `https://www.google.com/maps/dir/?api=1${from ? `&origin=${from.lat},${from.lng}` : ""}&destination=${to.lat},${to.lng}&travelmode=walking`;
