/**
 * お店ページから外へ出るリンクの種類（送客の計測に使う）。
 * route＝地図・経路、tel＝電話、official＝お店の公式サイト・公式SNS、reserve＝予約できるページ、source＝そのほかの出典
 */
export type OutType = "route" | "tel" | "official" | "reserve" | "source";

/** 予約を受け付けるページのドメイン。公式の予約ページ（owst.jp・gorp.jp）もここに入れる */
const RESERVE = /(^|\.)(hotpepper\.jp|owst\.jp|tabelog\.com|gnavi\.co\.jp|gorp\.jp|tablecheck\.com|ikyu\.com|toreta\.in|ebica\.jp|opentable\.(jp|com)|retty\.me|hitosara\.com|reserve\.)/;

export function outType(url: string, official: boolean): OutType {
  if (url.startsWith("tel:")) return "tel";
  let host = "";
  try { host = new URL(url).hostname; } catch { return official ? "official" : "source"; }
  if (/(^|\.)google\.[a-z.]+$/.test(host) && url.includes("/maps")) return "route";
  if (RESERVE.test(host) || /\/(reserve|yoyaku|booking)/i.test(url)) return "reserve";
  return official ? "official" : "source";
}
