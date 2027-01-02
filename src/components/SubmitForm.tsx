"use client";

import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { stations } from "@/data/stations";
import { track } from "@/lib/track";

/**
 * フォームは Cloudflare Pages Functions（functions/api/form.js）で受け取る。
 * 項目を変えたら、functions/api/form.js の FORMS も合わせて直すこと。
 */
async function send(e: FormEvent<HTMLFormElement>) {
  const data = new FormData(e.currentTarget);
  const body = new URLSearchParams();
  data.forEach((v, k) => body.append(k, String(v)));
  const res = await fetch("/api/form", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) throw new Error(String(res.status));
}

function PostForm({ name, done, children }: { name: string; done: ReactNode; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (state === "sent") return <p className="done" role="status">{done}</p>;
  return (
    <form
      name={name}
      className="form"
      style={{ padding: 0 }}
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        try {
          await send(e);
          setState("sent");
          track("form_submit", { form_name: name });
        } catch {
          setState("error");
        }
      }}
    >
      <input type="hidden" name="form-name" value={name} />
      <p hidden>
        <label>この欄は空のままにしてください <input name="bot-field" /></label>
      </p>
      {children}
      {state === "error" && <p className="form-error" role="alert">送信できませんでした。時間をおいて、もう一度お試しください。</p>}
      <p className="hint">送っていただいた内容の扱いは<Link href="/privacy/">プライバシーポリシー</Link>をご覧ください。</p>
      <div><button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "送信中…" : "送信する"}</button></div>
    </form>
  );
}

export const SUBMIT_CHECKS = ["電源がある", "無料Wi-Fiがある", "時間制限がない", "閉店している", "営業時間が変わった"];

export function SubmitForm() {
  return (
    <PostForm name="submit-spot" done="ありがとうございます。内容を確認してから反映します。">
      <label>
        お店・施設の名前
        <input name="shop" type="text" required placeholder="例：〇〇珈琲 渋谷店" />
      </label>
      <label>
        最寄り駅
        <select name="station" defaultValue="渋谷">
          {stations.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}
          <option value="その他">その他</option>
        </select>
      </label>
      <fieldset>
        <legend>あてはまるもの</legend>
        {SUBMIT_CHECKS.map((t) => (
          <label key={t}><input type="checkbox" name="checks" value={t} /> {t}</label>
        ))}
      </fieldset>
      <label>
        電源のある席の場所・数
        <input name="power" type="text" placeholder="例：窓際カウンター8席すべて" />
      </label>
      <label>
        ひとこと
        <textarea name="memo" rows={4} placeholder="混む時間帯、静かさ、おすすめの席、間違いの内容など" />
        <span className="hint">他のサイトの口コミや写真の転載はご遠慮ください。ご自身で確認した情報のみ受け付けています。</span>
      </label>
      <label>
        メールアドレス（任意・返信が必要なとき）
        <input name="email" type="email" autoComplete="email" />
      </label>
    </PostForm>
  );
}

export function ContactForm() {
  return (
    <PostForm name="contact" done="お問い合わせを受け付けました。返信が必要な内容には、いただいたメールアドレスにお送りします。">
      <label>
        お名前（任意）
        <input name="name" type="text" autoComplete="name" />
      </label>
      <label>
        メールアドレス
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        内容
        <textarea name="message" rows={6} required />
      </label>
    </PostForm>
  );
}

export const SHOP_INTERESTS = ["掲載内容を直したい", "写真やメニューを載せたい", "有料の掲載プランの案内がほしい", "掲載をやめてほしい"];

/** お店・運営会社の方向けの窓口。情報の更新と、有料掲載の事前案内の受付 */
export function ShopForm() {
  return (
    <PostForm name="shop" done="ありがとうございます。公式情報と照らし合わせて確認し、ご連絡します。">
      <label>
        お店の名前
        <input name="shop" type="text" required placeholder="例：〇〇珈琲 渋谷店" />
      </label>
      <label>
        掲載ページのURL（載っている場合）
        <input name="page" type="text" inputMode="url" placeholder="https://thirdplace-japan.com/place/..." />
      </label>
      <label>
        ご担当者のお名前
        <input name="name" type="text" required autoComplete="name" />
      </label>
      <label>
        お店でのお立場
        <select name="role" defaultValue="店長・スタッフ">
          <option>オーナー</option>
          <option>店長・スタッフ</option>
          <option>本部・運営会社</option>
          <option>その他</option>
        </select>
      </label>
      <label>
        メールアドレス
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <fieldset>
        <legend>ご用件（いくつでも）</legend>
        {SHOP_INTERESTS.map((t) => (
          <label key={t}><input type="checkbox" name="interests" value={t} /> {t}</label>
        ))}
      </fieldset>
      <label>
        内容
        <textarea name="message" rows={5} placeholder="電源のある席の数、Wi-Fi、時間制限、犬の同伴ルールなど、変わった点をお書きください" />
        <span className="hint">いただいた内容は、お店の公式サイトやSNSと照らし合わせてから反映します。</span>
      </label>
    </PostForm>
  );
}

export const DOG_WHERE_CHOICES = ["店内OK", "テラス席のみ", "席や時間で変わる", "犬は入れない"] as const;
export const DOG_SIZES = ["小型犬", "中型犬", "大型犬"] as const;
export const DOG_RULES = ["リード必須", "マナーウェア・おむつ", "床に降ろさない（抱っこ・カート）", "ソファ・椅子に乗せない", "予約がおすすめ", "頭数の制限あり", "ワクチン証明が必要"] as const;

type DogShop = { id: string; name: string; station: string };

/**
 * 犬OKのお店の方が、犬の条件と写真を送るフォーム（/for-shops/dog/）。
 * ?place=<お店のid> で開くと、そのお店を選んだ状態になる
 */
export function DogShopForm({ shops }: { shops: DogShop[] }) {
  const [place, setPlace] = useState("");
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("place") ?? "";
    if (shops.some((s) => s.id === id)) setPlace(id);
  }, [shops]);
  const shop = shops.find((s) => s.id === place);
  return (
    <PostForm name="dog-shop" done={<>ありがとうございます。お店の公式サイトやSNSと照らし合わせて確認し、ページに反映します。確認のためにメールでご連絡することがあります。</>}>
      <label>
        掲載しているお店
        <select name="place" value={place} onChange={(e) => setPlace(e.target.value)}>
          <option value="">まだ載っていない・一覧にない</option>
          {shops.map((s) => <option key={s.id} value={s.id}>{s.name}（{s.station}）</option>)}
        </select>
      </label>
      {!shop && (
        <label>
          お店の名前
          <input name="shop" type="text" required placeholder="例：〇〇カフェ 代々木公園店" />
        </label>
      )}
      {shop && <input type="hidden" name="shop" value={shop.name} />}
      <label>
        ご担当者のお名前
        <input name="name" type="text" required autoComplete="name" />
      </label>
      <label>
        お店でのお立場
        <select name="role" defaultValue="オーナー">
          <option>オーナー</option>
          <option>店長・スタッフ</option>
          <option>本部・運営会社</option>
        </select>
      </label>
      <label>
        メールアドレス
        <input name="email" type="email" required autoComplete="email" />
        <span className="hint">確認のご連絡にだけ使い、ほかの目的には使いません。</span>
      </label>
      <fieldset>
        <legend>犬が入れる場所</legend>
        {DOG_WHERE_CHOICES.map((t) => <label key={t}><input type="radio" name="where" value={t} required /> {t}</label>)}
      </fieldset>
      <fieldset>
        <legend>入れる犬の大きさ（いくつでも）</legend>
        {DOG_SIZES.map((t) => <label key={t}><input type="checkbox" name="sizes" value={t} /> {t}</label>)}
      </fieldset>
      <fieldset>
        <legend>お願いしていること（いくつでも）</legend>
        {DOG_RULES.map((t) => <label key={t}><input type="checkbox" name="rules" value={t} /> {t}</label>)}
      </fieldset>
      <fieldset>
        <legend>犬用のメニュー</legend>
        {["ある", "ない"].map((t) => <label key={t}><input type="radio" name="menu" value={t} /> {t}</label>)}
      </fieldset>
      <fieldset>
        <legend>駐車場</legend>
        {["お店の駐車場がある", "提携の駐車場がある", "ない"].map((t) => <label key={t}><input type="radio" name="parking" value={t} /> {t}</label>)}
      </fieldset>
      <label>
        載せてよい写真のURL（1行に1つ）
        <textarea name="photos" rows={3} placeholder={"公式Instagramの投稿のURLや、Googleドライブなどの共有リンク"} />
        <span className="hint">店内・テラスで犬と過ごせる様子が分かる写真がおすすめです。</span>
      </label>
      <fieldset>
        <legend>写真の掲載</legend>
        <label><input type="checkbox" name="photo_ok" value="掲載を許可する" /> 送った写真はお店の権利があるもので、このサイトに載せてかまいません</label>
      </fieldset>
      <label>
        そのほか伝えたいこと
        <textarea name="message" rows={4} placeholder="テラスは冬も使える、雨の日は店内OKになる、など" />
        <span className="hint">いただいた内容は、公式サイトやSNSの記載と照らし合わせてから反映します。評価や順位は、掲載料やお申し込みで変わりません。</span>
      </label>
    </PostForm>
  );
}

export type ConfirmItem = { label: string; value: string };

/**
 * お店の方が、いま載っている内容を1項目ずつ「合っている／違う」で返すフォーム（/for-shops/confirm/<id>/）。
 * 合っている項目は ok、違う項目は fixes に「項目：正しい内容」で入れて送る
 */
export function ShopConfirmForm({ place, shop, items }: { place: string; shop: string; items: ConfirmItem[] }) {
  const [ans, setAns] = useState<Record<number, "ok" | "ng">>({});
  const [fix, setFix] = useState<Record<number, string>>({});
  const allOk = () => setAns(Object.fromEntries(items.map((_, i) => [i, "ok" as const])));
  const done = items.filter((_, i) => ans[i]).length;
  return (
    <PostForm name="shop-confirm" done={<>ありがとうございます。いただいた内容を公式の連絡先と照らし合わせてから、ページに「お店が確認済み」と表示します。直す点があれば、公式サイトやSNSで確かめて反映します。</>}>
      <input type="hidden" name="place" value={place} />
      <input type="hidden" name="shop" value={shop} />
      <div className="cf-head">
        <span>{done}/{items.length} 項目</span>
        <button type="button" className="btn white cf-all" onClick={allOk}>すべて合っている</button>
      </div>
      <ol className="cf-list">
        {items.map((it, i) => (
          <li key={it.label} className={`cf-item${ans[i] === "ok" ? " is-ok" : ans[i] === "ng" ? " is-ng" : ""}`}>
            <div className="cf-q"><b>{it.label}</b><span>{it.value}</span></div>
            <div className="cf-a" role="group" aria-label={`${it.label}は合っていますか`}>
              <button type="button" aria-pressed={ans[i] === "ok"} onClick={() => setAns({ ...ans, [i]: "ok" })}>合っている</button>
              <button type="button" aria-pressed={ans[i] === "ng"} onClick={() => setAns({ ...ans, [i]: "ng" })}>違う</button>
            </div>
            {ans[i] === "ok" && <input type="hidden" name="ok" value={it.label} />}
            {ans[i] === "ng" && (
              <label className="cf-fix">
                正しい内容
                <input type="text" value={fix[i] ?? ""} onChange={(e) => setFix({ ...fix, [i]: e.target.value })} placeholder="例：月曜定休、11:00〜20:00" required />
                <input type="hidden" name="fixes" value={`${it.label}：${fix[i] ?? ""}`} />
              </label>
            )}
          </li>
        ))}
      </ol>
      <label>
        ご担当者のお名前
        <input name="name" type="text" required autoComplete="name" />
      </label>
      <label>
        お店でのお立場
        <select name="role" defaultValue="オーナー">
          <option>オーナー</option>
          <option>店長・スタッフ</option>
          <option>本部・運営会社</option>
        </select>
      </label>
      <label>
        メールアドレス
        <input name="email" type="email" required autoComplete="email" />
        <span className="hint">お店の公式サイトに載っている連絡先と同じアドレスだと、すぐに「確認済み」にできます。確認のご連絡にだけ使います。</span>
      </label>
      <label>
        そのほか伝えたいこと（任意）
        <textarea name="message" rows={3} placeholder="写真を載せてほしい、メニューが変わった、など" />
      </label>
    </PostForm>
  );
}
