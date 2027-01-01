# Third place

目的に合ったカフェを東京の駅ごとに探せる、シンプルな案内サイト（地図＋記事）。電源・Wi-Fi・営業時間などを公式情報で確かめて載せる。サイト名は `src/lib/brand.ts` だけで変えられる。将来は利用者がお気に入りを投稿・共有するSNSに広げる。

## 目的と評価軸

| 目的 | URL | スコア | 3つの軸（重み） |
|---|---|---|---|
| カフェ作業 | /work/<駅>/ | 作業スコア | Wi-Fi（35%）・電源（35%）・作業しやすさ（30%） |
| 犬と行く | /dog/<駅>/ | わんこスコア | 犬の入店：店内OK/テラスのみ（50%）・犬ごはん（20%）・駐車場（30%） |
| 子どもと行く | 準備中 | | |
| 誕生会をひらく | 準備中 | | |

目的の追加は `src/lib/purposes.ts` に1件足すだけで、駅ページ・フィルター・スコア・地図のピンが揃う。

## いまの状態（試作 v0.2）

- トップ（目的→駅）／目的×駅ページ（地図＋条件で絞り込み）／店舗ページ／記事／投稿フォーム（送信は未接続）
- 店舗データは **すべて見本**（`src/data/spots.ts`）。店名は架空で、実在の店舗とは関係ない
- 最初の10駅：渋谷・新宿・池袋・東京・品川・恵比寿・中目黒・吉祥寺・秋葉原・横浜

## 技術構成

| 役割 | 使うもの | 費用 |
|---|---|---|
| フレームワーク | Next.js 15（App Router、全ページ静的生成） | 0円 |
| ホスティング | Cloudflare Pages 無料枠 | 0円 |
| 地図 | MapLibre GL ＋ OpenFreeMap のOSMタイル（APIキー不要） | 0円 |
| 店舗データ | 当面はリポジトリ内のTSファイル → 投稿機能を入れる段階で Supabase（PostGIS） | 0円〜 |
| フォント | Dela Gothic One／Zen Kaku Gothic New／IBM Plex Mono（next/font で自前配信） | 0円 |

地図タイルが読み込めないときは、駅を中心に徒歩3・6・9分の同心円を描く簡易地図に自動で切り替わる。

## 開発

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 本番ビルド
npm run export     # 静的HTMLを out/ に書き出す
npm run import:osm # OSMから各駅のカフェ候補を data/osm/ に取得（調査用）
npm run build:routes              # 新しく足したお店だけ、駅の出口→お店の徒歩ルートを計算
npm run build:routes -- --all     # 全店を引き直す
npm run video:route -- <店のid>    # 駅→お店の道順の縦動画（MP4）を out/videos/ に書き出す（SNS・記事用）
```

環境変数

- `NEXT_PUBLIC_SITE_URL`：本番のURL（canonical・サイトマップ用）
- `NEXT_PUBLIC_ALLOW_INDEX=0`：検索エンジンから隠す（未設定なら掲載を許可）
- `NEXT_PUBLIC_GA_ID`：GA4 の測定ID（G-から始まる）。設定すると全ページで計測
- `NEXT_PUBLIC_GSC_VERIFICATION`：Search Console の「HTMLタグ」確認コード（content の値）。未設定ならコード内の既定値を使う

配信は Cloudflare Pages（2026-12-10 に Netlify から移行）。main へのマージで本番に反映され、ほかのブランチは `<ブランチ>.<プロジェクト>.pages.dev` のプレビューになる（検索エンジンには載せない）。ビルドは `npm run export`、出力は `out`。301 転送は `functions/_redirect-rules.js`、フォームの受け口は `functions/api/form.js`（KV バインディング `FORMS` に保存）。

## 新店・話題のカフェ候補（未掲載の店を見つける）

`npm run leads`（4時間ごと）と `npm run leads -- --weekly`（週1回）で、まだ載っていないカフェの候補を集める。GitHub Actions（`.github/workflows/cafe-leads.yml`）が月曜7時に、その週の候補を Issue（ラベル `cafe-leads`）にまとめる。データは自動で書きかえない。候補は公式サイトで確かめてから `src/data/listings.ts` に足す。

| 情報源 | 何がわかるか | 使ってよい理由 |
|---|---|---|
| PR TIMES の RSS・検索 | 新店のプレスリリース（チェーン・個人店・ドッグカフェ） | robots.txt で許可、規約に自動取得の禁止なし。タイトルとリンクだけ使い、本文は写さない |
| Hanako の RSS | 雑誌で取り上げられた話題の店 | RSS は配信用。タイトルとリンクだけ使う |
| スターバックスの店舗サイトマップ | 新しい店番号＝新店（東京都・横浜・川崎だけ） | robots.txt で許可。前回の店番号は `data/leads/starbucks-ids.json` |
| OpenStreetMap（Overpass API） | 最近地図に足されたカフェ、`dog=yes` のカフェ | ODbL（出典の表記が要る） |

使わないもの：Googleマップ・Googleニュースの RSS（robots.txt で禁止）、食べログ・ホットペッパー・ぐるなび・Retty、Instagram・X・TikTok の画面（規約でスクレイピング禁止）、ELLE（このツールの名前で読むと 403）。SNS を使うなら公式 API で（X API は従量課金、Instagram はハッシュタグ検索にアプリ審査が要る）。

## 地図の道順アニメーション

- 店舗ページ：駅の出口からお店まで、道順の線が地図の上を伸びていく（徒歩◯分・距離つき）。最初はSVGで道順だけ描き、地図に近づいてから MapLibre を読み込む
- 駅ページ：駅から各店への道を点線で描き、ピンを押すとその店までの道を太線で描き直す
- 経路は `npm run build:routes` で前もって計算し `src/data/walkRoutes.json` に保存（出口の位置＝Overpass、徒歩経路＝FOSSGISのOSRM）。表示のたびに経路APIを呼ばないので、APIキー・料金はかからない
- 出口は「アクセス」の文（東口・40番出口・南改札など）から探す。書かれていなければお店に一番近い出入口から引く。駅構内・駅直結のお店は線を描かない
- お店を足したら `npm run build:routes` を実行してコミットする（経路のないお店は今までどおりGoogleマップの埋め込みを出す）
- 動画は `npm run video:route` で書き出す。Playwright と ffmpeg が必要（`npm i --no-save playwright && npx playwright install chromium`）

## データの方針

- 食べログ・Googleマップの店舗情報・口コミ・写真は転載しない
- 位置と店名の候補は OpenStreetMap（ODbL、クレジット表記必須）
- 電源席の数・位置、時間制限などは現地調査と投稿で埋め、店ごとに「最終確認日」を出す
- 見本データ（`source: "sample"`）はサイトマップと構造化データから除外している

## 掲載店の見回り（基本情報の更新）

`npm run check:listings -- --render --save` で、掲載店の**公式ページだけ**を開き、次の3つを `out/listings-check.md` に書き出す。データは自動で直さない（人が公式ページで確かめて `src/data/listings.ts` を直し、PRにする）。

1. 閉店・移転の疑い：ページが開けない（404など）、店のページからトップに飛ばされる、「閉店」「営業終了」「休業中」などの記載
2. 変わった・合わない：前回の見回りから「営業時間・電源・Wi-Fi・席数・犬・たばこ」の書き方が変わった／掲載の営業時間の時刻が公式ページに無い
3. 自動では読めない：出典が食べログ・ホットペッパー・ぐるなびだけの店、robots.txt や 403 で断られたページ（手で確かめる）

- 比較元は `data/watch/official-pages.json`（`--save` で更新）。年末年始など日付つきのお知らせは比較から外す
- `--touch` を付けると、出典がすべて公式で、前回から変化なし・掲載とも合う店だけ `checkedAt` を今日にする
- 食べログ・ホットペッパー・ぐるなび・Googleマップは規約で自動取得を禁じているので読まない。robots.txt を守り、同じサイトには3秒あけ、送り主が分かる User-Agent で読む
- JavaScript で中身を出すページ（コメダ・スタバなど）は `--render` で Playwright を使う

## デザインの考え方

- 編集的なトーン：白・青・黄色に濃紺の線。見出しは太い明朝（しっぽり明朝B1）、数字と英字は Fraunces、本文はゴシック
- 人物イラスト：[Open Peeps](https://www.openpeeps.com/)（Pablo Stanley、CC0：商用・改変可・クレジット不要）を react-peeps（MIT）で描画。犬・テーブル・東京タワーなどの小物は自作SVG（`src/components/People.tsx`, `HeroStage.tsx`, `PurposeArt.tsx`）
- 東京らしさ：駅カードは駅名標（かな・漢字・ローマ字＋路線色の帯）
- 色は意味にだけ使う：目的ごとの色（作業＝青、犬＝オレンジ、子連れ＝緑、誕生会＝ピンク）と、軸ごとの色
- どの店も同じ「スコア＋3本のバー」で比べられる
- ライト／ダーク両対応、スマホでは地図が上・一覧が下

## 次にやること

1. ドメインとサイト名の決定、Vercel・GA4・Search Console を apexforce.co 配下の ToC 用に作成
2. `import:osm` で10駅の候補を取得 → 現地調査シートで電源・時間制限を埋める
3. 投稿フォームを Supabase につなぐ（承認制、スパム対策）
4. 駅×条件のSEOページ（例：「渋谷 電源カフェ」「吉祥寺 犬連れ カフェ 駐車場」）を追加
5. 子連れ・誕生会の評価軸を決めて追加
