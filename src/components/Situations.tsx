import { currentSeason, nextSituations, shelfCards, shelvesOf, type Side } from "@/lib/situations";
import { NextLink, NextView } from "./NextTrack";
import "./cluster.css";

/** トップ：いまの時期の状況（日付で入れ替わる） */
export function SeasonBox() {
  const s = currentSeason();
  if (!s) return null;
  return (
    <NextView className="sit-season" label={s.tag} where="home_season" from="home">
      <em>{s.tag}</em>
      <b>{s.title}</b>
      <ul>{s.cards.map((c, i) => <li key={c.slug}><NextLink href={`/articles/${c.slug}/`} where="home_season" from="home" axis={s.tag} pos={i + 1}>{c.label}</NextLink></li>)}</ul>
    </NextView>
  );
}

/** トップ：状況の棚（質問＋横に並ぶ記事） */
export function Shelves({ side }: { side: Side }) {
  return (
    <NextView className={`sit-shelves sit-${side}`} label="状況で選ぶ" where={`home_shelf_${side}`} from="home">
      {shelvesOf(side).map((s) => (
        <div key={s.key} className="sit-shelf">
          <p>{s.q}</p>
          <ul>
            {shelfCards(s).map((c, i) => (
              <li key={c.slug}>
                <NextLink href={`/articles/${c.slug}/`} className={c.isNew ? "is-new" : undefined} where={`home_shelf_${side}`} from="home" axis={s.key} pos={i + 1}>
                  {c.label}{c.n > 0 && <span className="num">{c.n}</span>}
                </NextLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </NextView>
  );
}

/** 記事の下：読み終えた人を、別の状況の記事へ運ぶ */
export function SituationNav({ slug, hereLabel }: { slug: string; hereLabel?: string }) {
  const rows = nextSituations(slug);
  if (!rows?.length) return null;
  return (
    <NextView className="sit-next" label="ほかの条件でも探す" where="article_bottom" from={slug}>
      <h2>ほかの条件でも探す</h2>
      {hereLabel && <p>いま見ている条件：{hereLabel}</p>}
      <ul>
        {rows.map(({ axis, card }, i) => (
          <li key={card.slug}>
            <NextLink href={`/articles/${card.slug}/`} where="article_bottom" from={slug} axis={axis} pos={i + 1}>
              <small>{axis}</small>
              <b>{card.article.title.split("｜")[0]}</b>
              <span aria-hidden>→</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </NextView>
  );
}
