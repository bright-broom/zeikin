import { rakutenBands, rakutenGenres } from './affiliates';
import type { RakutenPick } from './affiliates';
import { RakutenLink } from './PrAnchor';

const Group = ({ title, picks }: { title: string; picks: readonly RakutenPick[] }) =>
  picks.length > 0 && (
    <>
      <p className="shelf__label">{title}</p>
      <ul className="shelf__list">
        {picks.map((p) => (
          <li key={p.label}>
            <RakutenLink offer="rakutenFurusato" url={p.url} text={`楽天ふるさと納税 ${p.label}`} placement="furusato-shelf" className="shelf__link" />
          </li>
        ))}
      </ul>
    </>
  );

/**
 * 楽天ふるさと納税の、寄附額とジャンルの入り口（PR）。left を渡すと、残りの額に収まる寄附額も出す。
 * リンクを発行していない環境（開発中など）では何も出さない。
 */
export const RakutenShelf = ({ left = 0 }: { left?: number }) => {
  const bands = rakutenBands(left);
  const genres = rakutenGenres();
  if (bands.length + genres.length === 0) return null;
  return (
    <div className="shelf">
      <Group title="残りの額に収まる寄附額から選ぶ" picks={bands} />
      <Group title="人気ランキングから選ぶ" picks={genres} />
    </div>
  );
};
