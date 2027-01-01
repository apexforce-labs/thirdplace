/**
 * 「行きましたか？」の1問（VisitAsk）のための、聞く相手の記録。
 * 地図・道順・公式ページを開いた人（＝行くつもりの人）だけを、この端末の localStorage に1件だけ覚える。
 * サーバーには送らない。答えたときだけ、選んだ答えとお店のIDを /api/form（"visit"）に送る。
 *
 * 地図などのリンクを、data-ask-id などを付けた要素の中に置くと対象になる（VisitAsk.tsx がクリックを拾う）。
 *   data-ask-id       お店のID（英小文字・数字・ハイフン。チェーンは "sb-123" のように頭に付ける）
 *   data-ask-name     お店の名前（シートに出す）
 *   data-ask-q        聞くこと：open（開いてた？）・power（電源の席）・dog（犬の居場所）・crowd（混み具合）
 *   data-ask-station / data-ask-station-name   あれば、答えたあとに「保存」を出す
 */
export type AskQ = "open" | "power" | "dog" | "crowd";
export type Pending = { id: string; name: string; q: AskQ; at: number; station?: string; stationName?: string; snoozed?: number };

const KEY = "tp_visit_ask_v1";
const DONE = "tp_visit_ask_done_v1";

/**
 * 地図を開いてから、これより時間がたっていなければ聞かない。
 * すぐ戻った人はまだ店に着いていないので、想像の答えが「行った人の確認」に混ざらないようにする
 * （歩いて着いて、席を見るまでの時間）。それより前に戻った人には、次に開いたときに聞く。
 */
export const RETURN_MIN_MS = 30 * 60 * 1000;
/** 次にサイトを開いたときに聞くのは、地図を開いてからこの期間まで */
export const MAX_AGE_MS = 3 * 24 * 3600 * 1000;
/** 「まだ行っていない」を押したら、このあと以降にもう一度だけ聞く（「まだ」は集計に入れない） */
export const SNOOZE_MS = 2 * 3600 * 1000;

/**
 * 聞き方（店・企業向けの指標3「情報の確認」と、指標4「来た客の様子」）。
 * 1問目はお店の情報が合っていたか。答えた人にだけ、任意で2問目（more）を聞く。
 * key と value は functions/api/form.js の VISIT_CHOICES と合わせる。
 */
export type Opt = { label: string; value: string; tone: "good" | "mid" | "bad" | "none" };
export type Ask = { key: string; ask: (name: string) => string; opts: Opt[] };
export const QUESTIONS: Record<AskQ, Ask & { more?: Ask; why: string }> = {
  open: {
    key: "open", ask: (n) => `${n}、開いていましたか？`, why: "次にこの日の営業を調べる人に表示されます。",
    opts: [{ label: "開いてた", value: "開いてた", tone: "good" }, { label: "閉まってた", value: "閉まってた", tone: "bad" }],
  },
  power: {
    key: "outlet", ask: (n) => `${n}、電源のある席はありましたか？`, why: "次に電源の席を探す人の目安になります。",
    opts: [{ label: "あった", value: "あった", tone: "good" }, { label: "見つからなかった", value: "見つからなかった", tone: "bad" }],
    more: {
      key: "stay", ask: () => "どのくらいいましたか？",
      opts: [{ label: "1時間まで", value: "1時間まで", tone: "none" }, { label: "1〜3時間", value: "1〜3時間", tone: "none" }, { label: "3時間以上", value: "3時間以上", tone: "none" }],
    },
  },
  dog: {
    key: "dog", ask: (n) => `${n}、犬と店内に入れましたか？`, why: "次に犬と行く人の目安になります。",
    opts: [{ label: "店内OK", value: "店内", tone: "good" }, { label: "テラスだけ", value: "テラス", tone: "mid" }, { label: "入れない", value: "入れない", tone: "bad" }],
    more: {
      key: "dogsize", ask: () => "一緒に行った犬は？",
      opts: [{ label: "小型", value: "小型", tone: "none" }, { label: "中型", value: "中型", tone: "none" }, { label: "大型", value: "大型", tone: "none" }],
    },
  },
  crowd: {
    key: "crowd", ask: (n) => `${n}、混んでいましたか？`, why: "次にこのお店に行く人の目安になります。",
    opts: [{ label: "すいてた", value: "すいてた", tone: "good" }, { label: "ふつう", value: "ふつう", tone: "mid" }, { label: "混んでた", value: "混んでた", tone: "bad" }],
  },
};

/** 答えの使い道（答える画面に1行で出す。利用規約・プライバシーポリシーと合わせる） */
export const USE_NOTE = "答えは個人が分からない形で集計し、このサイトの表示と、お店への報告などに使います。";

const ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

export function readPending(): Pending | null {
  try {
    const p = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (!p || typeof p.id !== "string" || !ID_RE.test(p.id) || !(p.q in QUESTIONS) || typeof p.at !== "number") return null;
    if (Date.now() - p.at > MAX_AGE_MS) { clearPending(); return null; }
    return p;
  } catch {
    return null;
  }
}

export function setPending(p: Pending) {
  if (!ID_RE.test(p.id) || !(p.q in QUESTIONS) || answered(p.id)) return;
  try { window.localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* 保存できない環境では聞かない */ }
}

export function clearPending() {
  try { window.localStorage.removeItem(KEY); } catch { /* なにもしない */ }
}

/** 同じお店には、答えてから30日は聞かない */
export function answered(id: string): boolean {
  try {
    const d = JSON.parse(window.localStorage.getItem(DONE) ?? "{}") as Record<string, number>;
    return typeof d[id] === "number" && Date.now() - d[id] < 30 * 24 * 3600 * 1000;
  } catch {
    return false;
  }
}

export function markAnswered(id: string) {
  try {
    const d = JSON.parse(window.localStorage.getItem(DONE) ?? "{}") as Record<string, number>;
    d[id] = Date.now();
    const keep = Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 100);
    window.localStorage.setItem(DONE, JSON.stringify(Object.fromEntries(keep)));
  } catch { /* なにもしない */ }
}

/** いま聞いてよいか。return は地図から戻った直後、next は次にページを開いたとき */
export function dueNow(p: Pending, how: "return" | "next"): boolean {
  const age = Date.now() - p.at;
  if (age < RETURN_MIN_MS) return false;
  if (p.snoozed && Date.now() - p.snoozed < SNOOZE_MS) return false;
  return how === "return" || age <= MAX_AGE_MS;
}
