/**
 * Googleマップ。Maps Embed API（無料・回数無制限）で表示する。
 * APIキーは NEXT_PUBLIC_GMAPS_EMBED_KEY（Google Cloudで「Maps Embed API」だけに制限したキー）。
 * キーが未設定のときは「Googleマップで開く」リンクだけ出す。
 */
// 制限つきの公開キー（Maps Embed API のみ、thirdplace-japan.com などの本番ドメインからのみ有効）
const KEY = process.env.NEXT_PUBLIC_GMAPS_EMBED_KEY ?? "AIzaSyAQMoGo__sg6OGDWkXKGcSIrNqMgrgpNsQ";

// APIキーは本番ドメインでしか通らない。プレビュー（Cloudflare Pages の main 以外のブランチ）では
// キーなしの埋め込みに切り替えて、「このAPIキーは使えません」エラーを出さない。
const IS_PROD = process.env.CF_PAGES_BRANCH
  ? process.env.CF_PAGES_BRANCH === "main"
  : !process.env.CONTEXT || process.env.CONTEXT === "production";

export function GoogleMapEmbed({ name, address }: { name: string; address: string }) {
  const q = `${name} ${address}`;
  const open = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  return (
    <div className="gmap panel">
      {KEY && (
        <iframe
          title={`${name}の地図`}
          src={
            IS_PROD
              ? `https://www.google.com/maps/embed/v1/place?key=${KEY}&q=${encodeURIComponent(q)}&language=ja&region=JP`
              : `https://maps.google.com/maps?q=${encodeURIComponent(q)}&hl=ja&z=16&output=embed`
          }
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      )}
      <a className="btn white" href={open} data-out="route" data-out-link="map" target="_blank" rel="noopener noreferrer">Googleマップで開く</a>
    </div>
  );
}
