/**
 * GA4 のイベントを送る。運営者本人の端末（?ga_owner=1）や広告ブロックで gtag が無いときは何もしない。
 * イベント名を変えたら、KPIダッシュボードの「ユーザーの投稿・保存」の集計も合わせて直すこと。
 *
 * 送っているイベント
 * - visit_section_view   お店ページの「みんなの報告」が画面に入った（1ページ1回）
 * - visit_start          報告の選択肢を初めて押した（1ページ1回）
 * - visit_comment_open   「ひとこと添える」を開いた（1ページ1回）
 * - visit_submit         報告を送れた（has_comment: 1/0）
 * - visit_comment_submit ひとこと付きで報告を送れた
 * - visit_submit_error   報告を送れなかった（where: ask は下から出る1問）
 * - visit_ask_show       地図・公式を開いた人に、下から1問のシートを出した（q, how: return=戻った直後 / next=次に開いたとき, wait_min）
 * - visit_ask_answer     その1問に答えた（q, how, answer）
 * - visit_ask_skip       答えずに閉じた（why: close / later＝まだ行っていない）
 * - favorite_add / favorite_remove   保存・外す（where: place_header / article_card / after_report / favorites_list）
 * - station_register     よく使う駅を登録した（station, purpose, where: article / home）
 * - station_clear        よく使う駅の登録をやめた
 * - station_open_home / station_open_list   登録した駅からトップ・駅の一覧へ進んだ
 * - gap_answer         記事の店カードで、公式に書かれていないこと（電源・犬の席）に答えた（place, q, answer）
 * - finder_search      絞り込み・検索で探した条件と件数（finder, page, conds, hits, total, zero）。同じページで同じ条件は1回
 * - finder_zero_want   0件のときに「この条件で探していることを残す」を押した（finder, conds）
 * - next_view            次の記事への導線が画面に入った（where: article_bottom / article_cluster＝まとめの子記事のページ下 / article_body＝記事の途中 / home_shelf_work / home_shelf_dog / home_season, from: 記事のslug か home）
 * - next_click           その導線を押した（where, from, to: 行き先の記事slug, axis: 棚・軸, pos: 上から何番目）
 * - chain_tap            チェーンのボタンを押した（page, chain: mac / gusto / … / all, action: open＝答えを開く / compare＝比較表に戻る / find＝近くの店を探す / cond_番号＝マックの条件 / list＝店の一覧を開いた）
 * - outbound_route / outbound_tel / outbound_official / outbound_reserve / outbound_source
 *                      お店ページから店へ送るリンクを押した（place, part: work / dog, link: map / walk / parking / source / holiday / instagram, host）
 *                      ファミレス記事では place=記事のslug、link: store＝店のページ / search_チェーン＝公式の店舗検索 / チェーン名＝出典
 * - form_submit          お店の情報提供・問い合わせなどのフォームを送れた（form_name）
 */
type Params = Record<string, string | number>;

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return;
  try {
    gtag("event", event, params);
  } catch {
    // 計測の失敗で画面を止めない
  }
}
