import type { Metadata } from "next";
import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = { title: "情報を送る", description: "作業できるカフェや犬と行けるお店の情報、掲載内容の修正を送ってください。", alternates: { canonical: "/submit/" } };

export default function Submit() {
  return (
    <div className="wrap">
      <div className="form">
        <h1>情報を送る</h1>
        <p style={{ color: "var(--ink-2)" }}>知っている作業カフェや犬と行けるお店、掲載内容の間違いを教えてください。確認してからサイトに反映します。</p>
        <SubmitForm />
      </div>
    </div>
  );
}
