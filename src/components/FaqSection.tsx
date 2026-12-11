import type { Faq } from "@/lib/workFaq";

/** 「よくある質問」の表示（駅ページの .station-faq と同じ見た目） */
export function FaqSection({ title, items }: { title: string; items: Faq[] }) {
  if (items.length === 0) return null;
  return (
    <section className="station-faq" aria-label="よくある質問">
      <h2>{title}</h2>
      <dl>
        {items.map((f) => (
          <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>
        ))}
      </dl>
    </section>
  );
}

/** FAQPage の JSON-LD */
export const faqJsonLd = (items: Faq[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
