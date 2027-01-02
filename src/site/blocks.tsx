import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import {
  MessagesSquare,
  PiggyBank,
  ScanLine,
  Briefcase,
  Car,
  Umbrella,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  BookOpen,
  BookOpenCheck,
  CirclePause,
  Cog,
  FilePen,
  HandCoins,
  House,
  Info,
  KeyRound,
  MapPinned,
  Signpost,
  Star,
  Store,
  TrendingDown,
  LayoutGrid,
  LayoutList,
  Building2,
  Calculator,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Coins,
  CreditCard,
  FileText,
  FolderOpen,
  Gift,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  Link2,
  ListOrdered,
  Scale,
  Search,
  ShieldCheck,
  Smartphone,
  Table2,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  Zap,
} from '@icons';
import type { IconType } from '@icons';
import { partneredFirst } from './affiliates';
import type { AffKey, PrPlacement } from './affiliates';
import { offerImage } from './images';
import { iconOf } from './pageIcon';
import type { TopicImage } from './images';
import { PrAnchor } from './PrAnchor';
import { CHAPTERS, chaptersOf, neighborsOf, parentOf, siblingsOf, trailFor } from './tree';

export interface Faq {
  q: string;
  a: string;
}

/*
 * 文章のページで使う、絵とアイコンの部品。見出しとリンクのアイコンは、言葉と URL から自動で決める。
 */

/** 金額を計算できるページの URL。entry-server.tsx が、計算機を置いたページから作って渡す */
export const CalcContext = createContext<ReadonlySet<string>>(new Set());

/** 入口の絵。線は濃紺、面は水色。計算できるページだけ、面を金色にする（signs.css） */
export const Pic = ({ to, Icon, size = 48 }: { to: string; Icon?: IconType; size?: number }) => {
  const calc = useContext(CalcContext).has(to.split(/[#?]/)[0]);
  const Shape = Icon ?? iconOf(to);
  return <span className={calc ? 'pic pic--calc' : 'pic'}><Shape size={size} aria-hidden="true" /></span>;
};

const TOPIC_ICON: Record<TopicImage, IconType> = {
  salary: Wallet,
  furusato: Gift,
  house: Home,
  filing: Laptop,
  invest: TrendingUp,
  career: Briefcase,
  medical: HeartPulse,
  card: CreditCard,
  coin: Coins,
  family: Users,
  papers: FileText,
  scale: Scale,
  car: Car,
};

/** 見出しの言葉とアイコン。上から順に見て、最初に合ったもの */
const HEADING_ICONS: readonly [RegExp, IconType][] = [
  [/近い期限|時期/, CalendarClock],
  [/^迷ったとき/, Signpost],
  [/^テーマを|^もっとくわしく/, BookOpen],
  [/^車の税金のしくみ|^毎年いちばん/, Car],
  [/保険$|^自動車の保険|補償/, Umbrella],
  [/^知りたいこと|かで選ぶ$|^探し方/, Compass],
  [/^いまはかかっていない|いまの扱い/, CirclePause],
  [/^よく調べられる/, Star],
  [/^国に納める/, Landmark],
  [/^都道府県に納める/, MapPinned],
  [/^市区町村に納める/, Store],
  [/北海道|関東|中部|近畿|四国|九州/, MapPinned],
  [/何のための/, ShieldCheck],
  [/しくみ/, Cog],
  [/税金を減らす/, TrendingDown],
  [/^借りる前/, HandCoins],
  [/^買ったとき/, KeyRound],
  [/^住み始めて/, House],
  [/^口座と|^申告と納める|^申告が必要か/, FilePen],
  [/基本情報/, Info],
  [/決まりと金額/, BookOpenCheck],
  [/支援金/, HandCoins],
  [/住宅ローン|フラット35|変動金利/, House],
  [/金利|利息/, BadgePercent],
  [/^(目的|分野)から/, Compass],
  [/から計算|合わせて計算/, Calculator],
  [/すべての税金|分類/, Landmark],
  [/を探す/, Search],
  [/関連サービス|カード一覧|サービス（PR）|向け（PR）/, Zap],
  [/質問|FAQ|Questions|Frequentes|câu hỏi|질문|问题/i, CircleHelp],
  [/あわせて|関連|近い|近隣|ほかの|出典|Other|Explore|다른|其他/, Link2],
  [/流れ|手順|進め方|準備/, ListOrdered],
  [/書類|必要なもの/, FolderOpen],
  [/期限|間に合|いつ|から変わる|から変える|年内に/, CalendarClock],
  [/注意|間違え|前に|知っておく|確かめ|押さえ|もらえない/, ShieldCheck],
  [/会社が払って|都道府県/, Building2],
  [/人$|人・|条件|対象|相談/, UserCheck],
  [/比較|違い|どちら|比べ|申告か/, Scale],
  [/増える|上限|減る|戻る|使い道|増やす|差/, TrendingUp],
  [/早見表|内訳|ごとの|別の|別に|別 |一覧|Table|조견표|速查/, Table2],
];

/** 合う絵がない見出しには付けない。意味のない絵を並べると、絵が目印にならなくなるため */
export const headingIcon = (title: string): IconType | null => HEADING_ICONS.find(([re]) => re.test(title))?.[1] ?? null;

export const HeadingIcon = ({ title }: { title: string }) => {
  const Icon = headingIcon(title);
  return Icon && (
    <span className="doc__icon">
      <Icon size={34} aria-hidden="true" />
    </span>
  );
};

/** リンクの並び。金額だけの短いリンクは文字だけにし、ほかは分野のアイコンを付ける */
export const LinkList = ({ items }: { items: { href: string; label: string; Icon?: IconType }[] }) => {
  const plain = items.every((item) => !item.Icon && item.label.length <= 9);
  const tiles = !plain && items.length >= 6 && items.every((item) => item.label.length <= 16);
  // 6文字を超える名前は、スマホで3列にすると途中で折れるので2列にする
  const wide = items.some((item) => item.label.length > 6);
  if (tiles) return <RowLinks items={items.map((item) => ({ path: item.href, label: item.label, text: '', Icon: item.Icon }))} />;
  return (
    <ul className={plain ? `links links--plain${wide ? ' links--wide' : ''}` : 'links'}>
      {items.map((item) => {
        return (
          <li key={item.href}>
            <a href={item.href}>
              {!plain && <Pic to={item.href} Icon={item.Icon} size={28} />}
              <span>{item.label}</span>
              {!plain && <ChevronRight size={16} aria-hidden="true" className="links__arrow" />}
            </a>
          </li>
        );
      })}
    </ul>
  );
};

/** 長い一覧をしまっておく見出し。HTML には全部入っているので、検索エンジンも読める */
export const Fold = ({ title, icon: Icon, children }: { title: string; icon: IconType; children: ReactNode }) => (
  <details className="fold">
    <summary>
      <Icon size={20} aria-hidden="true" className="fold__icon" />
      <span>{title}</span>
      <ChevronRight size={18} aria-hidden="true" className="fold__arrow" />
    </summary>
    <div className="fold__body">{children}</div>
  </details>
);

export interface TopicCard {
  href: string;
  title: string;
  text: string;
}

/** 入口の並び。1ページを1つの絵で示す。スマホでは絵と名前だけにして3列に並べる */
export const RowLinks = ({ items }: { items: { path: string; label: string; text: string; Icon?: IconType }[] }) => (
  <ul className="tiles">
    {items.map(({ path, label, text, Icon }) => (
      <li key={path}>
        <a href={path}>
          <Pic to={path} Icon={Icon} />
          <strong>{label}</strong>
          {text && <span className="tiles__text">{text}</span>}
        </a>
      </li>
    ))}
  </ul>
);

export const TopicCards = ({ items }: { items: TopicCard[] }) => <RowLinks items={items.map((i) => ({ path: i.href, label: i.title, text: i.text }))} />;

/** 同じまとまりのページ。パソコンは本文の横、スマホは本文の後に出す。class は page-dates.mjs が本文から外すのに使う */
export const Siblings = ({ path }: { path: string }) => {
  const group = siblingsOf(path);
  if (!group || group.items.length < 2) return null;
  return (
    <nav className="readnext-side" aria-label={`${group.title}のページ`}>
      <p>{group.title}</p>
      <ul>
        {group.items.map((i) => (
          <li key={i.path}>
            <a href={i.path} aria-current={i.path === path ? 'page' : undefined}><Pic to={i.path} size={30} /><span>{i.label}</span></a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

/** 金額・都道府県のページの終わりに置く、同じ種類でよく調べられるページの並び（indexing.ts の buildPeers） */
export const Peers = ({ title, listed }: { title: string; listed: { href: string; label: string }[] }) =>
  listed.length === 0 ? null : (
    <nav className="readnext-peers" aria-label={title}>
      <Section title={title}>
        <LinkList items={listed} />
      </Section>
    </nav>
  );

/** 章のあいだを行き来する並び。最初は親のページ */
export const ChapterNav = ({ path }: { path: string }) => {
  const parent = CHAPTERS.find((c) => c.path === path)?.parent ?? path;
  const list = chaptersOf(parent);
  if (list.length === 0) return null;
  return (
    <nav className={list.length > 5 ? 'chapters chapters--many' : 'chapters'} aria-label="このテーマのページ">
      <a href={parent} aria-current={path === parent ? 'page' : undefined}><LayoutList size={20} aria-hidden="true" /><span>まとめ</span></a>
      {list.map((c) => (
        <a key={c.path} href={c.path} aria-current={path === c.path ? 'page' : undefined}><c.Icon size={18} aria-hidden="true" /><span>{c.label}</span></a>
      ))}
    </nav>
  );
};

/** ページの終わり。同じ分野の前と次、分野の入口へ */
export const ReadNext = ({ path }: { path: string }) => {
  const n = neighborsOf(path);
  if (!n) return null;
  const up = parentOf(path);
  const parent = up && up !== '/' ? up : null;
  if (!parent && !n.next) return null;
  const upLabel = parent ? trailFor(parent, '')?.at(-1)?.name : null;
  return (
    <nav className="readnext" aria-label="次に読むページ">
      {n.prev ? (
        <a href={n.prev.path} className="readnext__prev"><ArrowLeft size={20} aria-hidden="true" /><strong><span className="sr-only">前のページ：</span>{n.prev.label}</strong></a>
      ) : <span />}
      {parent && <a href={parent} className="readnext__up" aria-label={`1つ上のページ：${upLabel}`} data-tip={upLabel}><LayoutGrid size={26} aria-hidden="true" /></a>}
      {n.next ? (
        <a href={n.next.path} className="readnext__next"><n.next.Icon size={28} aria-hidden="true" /><strong><span className="sr-only">次のページ：</span>{n.next.label}</strong><ArrowRight size={20} aria-hidden="true" /></a>
      ) : <span />}
    </nav>
  );
};

/** 比較カードの印。ロゴは使わず、特徴が思い浮かぶアイコンを1件ずつ変える */
const OFFER_ICON: Partial<Record<AffKey, IconType>> = {
  freee: Smartphone,
  moneyForward: Link2,
  taxnap: ScanLine,
  yayoi: BookOpenCheck,
  rakutenFurusato: Gift,
  satofull: Smartphone,
  furunavi: Compass,
  furusatoChoice: HeartPulse,
  sbiSec: TrendingUp,
  rakutenSec: CreditCard,
  monexSec: Search,
  matsuiIdeco: PiggyBank,
  bizreach: Briefcase,
  recruitDirect: Building2,
  doda: Users,
  adecco: MessagesSquare,
  housingLoan: Scale,
  sbiShinsei: Landmark,
  auJibun: ShieldCheck,
  cryptoTax: Calculator,
  cryptoExchange: Coins,
};

interface CompareRow {
  name: string;
  strength: string;
  offer: AffKey;
}

const OfferIcon = ({ offer }: { offer: AffKey }) => {
  const Icon = OFFER_ICON[offer] ?? TOPIC_ICON[offerImage(offer)];
  return (
    <span className="compare__icon">
      <Icon size={28} aria-hidden="true" />
    </span>
  );
};

/** サービスの比較。1件ずつカードにし、スマホでも横に送らずに要点とボタンが見えるようにする */
export const CompareCards = <T extends CompareRow>({
  rows,
  specs,
  placement = 'comparison',
}: {
  rows: readonly T[];
  specs: { label: string; key: keyof T & string }[];
  placement?: PrPlacement;
}) => (
  <ul className="compare" data-count={rows.length}>
    {partneredFirst(rows).map((r) => (
      <li key={r.name} className="compare__card">
        <div className="compare__body">
          <h3 className="compare__name">
            <OfferIcon offer={r.offer} />
            <span>{r.name}</span>
          </h3>
          <p className="compare__text">{r.strength}</p>
          <dl className="compare__specs">
            {specs.map((s) => (
              <div key={s.key}>
                <dt>
                  <Check size={16} aria-hidden="true" />
                  <span>{s.label}</span>
                </dt>
                <dd>{String(r[s.key])}</dd>
              </div>
            ))}
          </dl>
        </div>
        <PrAnchor offer={r.offer} placement={placement} cta="公式サイトを見る" iconSize={16} />
      </li>
    ))}
  </ul>
);

/** いま書き出しているページの URL。entry-server.tsx が渡し、パンくずを地図（tree.ts）から出す */
export const PathContext = createContext<string | null>(null);

export const Breadcrumb = ({ items: own }: { items: { name: string; path?: string }[] }) => {
  const path = useContext(PathContext);
  const trail = path ? trailFor(path, own[own.length - 1].name) : null;
  const items: { name: string; path?: string }[] = trail ? trail.map((t, i) => (i === trail.length - 1 ? { name: t.name } : t)) : own;
  return (
  <nav className="crumbs" aria-label="現在の位置">
    <ol>
      {items.map((item) => (
        <li key={item.name}>{item.path === '/' ? <a href="/" aria-label="トップ"><House size={18} aria-hidden="true" /></a> : item.path ? <a href={item.path}>{item.name}</a> : <span aria-current="page">{item.name}</span>}</li>
      ))}
    </ol>
  </nav>
  );
};

/** 題名の横の絵。入口で押した絵と同じものを大きく出す */
export const Intro = ({ title, children }: { title: string; children?: ReactNode }) => {
  const path = useContext(PathContext);
  return (
    <div className="intro">
      {path && <Pic to={path} size={88} />}
      <div className="intro__body">
        <h1 className="intro__title">{title}</h1>
        {children}
      </div>
    </div>
  );
};

/** plain：見出しに絵を付けない（すぐ下に絵の入口が並ぶとき） */
export const Section = ({ title, children, id, plain = false }: { title: string; children: ReactNode; id?: string; plain?: boolean }) => (
  <section className={plain ? 'doc__section doc__section--signs' : 'doc__section'} id={id}>
    <h2 className="doc__title">
      {!plain && <HeadingIcon title={title} />}
      <span>{title}</span>
    </h2>
    {children}
  </section>
);

export const FaqList = ({ faqs }: { faqs: Faq[] }) => (
  <div className="faq">
    {faqs.map((f, i) => (
      <details key={f.q} className="faq__item" open={i === 0}>
        <summary>
          <span>{f.q}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <p>{f.a}</p>
      </details>
    ))}
  </div>
);
