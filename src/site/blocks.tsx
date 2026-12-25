import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import {
  MessagesSquare,
  PiggyBank,
  ScanLine,
  Briefcase,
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
  ClipboardList,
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
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { partneredFirst } from './affiliates';
import type { AffKey, PrPlacement } from './affiliates';
import { offerImage, topicFor } from './images';
import type { TopicImage } from './images';
import { PrAnchor } from './PrAnchor';
import { TopicPhoto } from './TopicPhoto';
import { TAX_ICON } from './taxIcons';
import { areaOf, CHAPTERS, chaptersOf, neighborsOf, parentOf, trailFor } from './tree';

export interface Faq {
  q: string;
  a: string;
}

/*
 * 文章のページで使う、絵とアイコンの部品。見出しとリンクのアイコンは、言葉と URL から自動で決める。
 */

/** いま書き出しているページの分野。entry-server.tsx が渡す */
export const TopicContext = createContext<TopicImage>('salary');
const useTopic = () => useContext(TopicContext);

const TOPIC_ICON: Record<TopicImage, LucideIcon> = {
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
};

/** 見出しの言葉とアイコン。上から順に見て、最初に合ったもの */
const HEADING_ICONS: readonly [RegExp, LucideIcon][] = [
  [/近い期限|時期/, CalendarClock],
  [/^迷ったとき/, Signpost],
  [/^テーマを|^もっとくわしく/, BookOpen],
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

export const headingIcon = (title: string): LucideIcon => HEADING_ICONS.find(([re]) => re.test(title))?.[1] ?? ClipboardList;

export const HeadingIcon = ({ title }: { title: string }) => {
  const Icon = headingIcon(title);
  return (
    <span className="doc__icon">
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
};

/** リンクの並び。金額だけの短いリンクは文字だけにし、ほかは分野のアイコンを付ける */
export const LinkList = ({ items }: { items: { href: string; label: string; Icon?: LucideIcon }[] }) => {
  const plain = items.every((item) => !item.Icon && item.label.length <= 9);
  const tiles = !plain && items.length >= 6 && items.every((item) => item.label.length <= 16);
  // 6文字を超える名前は、スマホで3列にすると途中で折れるので2列にする
  const wide = items.some((item) => item.label.length > 6);
  return (
    <ul className={plain ? `links links--plain${wide ? ' links--wide' : ''}` : tiles ? 'links links--tiles' : 'links'}>
      {items.map((item) => {
        const Icon = item.Icon ?? TOPIC_ICON[topicFor(item.href)];
        return (
          <li key={item.href}>
            <a href={item.href}>
              {!plain && <Icon size={tiles ? 26 : 18} strokeWidth={1.5} aria-hidden="true" className="links__icon" />}
              <span>{item.label}</span>
              {!plain && !tiles && <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" className="links__arrow" />}
            </a>
          </li>
        );
      })}
    </ul>
  );
};

/** 長い一覧をしまっておく見出し。HTML には全部入っているので、検索エンジンも読める */
export const Fold = ({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) => (
  <details className="fold">
    <summary>
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="fold__icon" />
      <span>{title}</span>
      <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" className="fold__arrow" />
    </summary>
    <div className="fold__body">{children}</div>
  </details>
);

export interface TopicCard {
  href: string;
  title: string;
  text: string;
  image?: TopicImage;
}

/** 写真つきの入り口 */
export const TopicCards = ({ items }: { items: TopicCard[] }) => (
  <ul className="topics">
    {items.map((item) => (
      <li key={item.href}>
        <a href={item.href} className="topics__card">
          <TopicPhoto name={item.image ?? topicFor(item.href)} className="topics__photo" />
          <span className="topics__body">
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </span>
        </a>
      </li>
    ))}
  </ul>
);

/** 分野の色を決める名前（color.css の data-area） */
export const areaKey = (path: string) => areaOf(path)?.path.split('/')[1];

/** アイコンと短い説明の付いた入口の並び。分野のページと、章のあるページで使う */
export const RowLinks = ({ items }: { items: { path: string; label: string; text: string; Icon: LucideIcon }[] }) => (
  <ul className="rows">
    {items.map(({ path, label, text, Icon }) => (
      <li key={path} data-area={areaKey(path)}>
        <a href={path}>
          <span className="rows__icon"><Icon size={26} strokeWidth={1.5} aria-hidden="true" /></span>
          <span className="rows__body"><strong>{label}</strong><span>{text}</span></span>
          <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" className="rows__arrow" />
        </a>
      </li>
    ))}
  </ul>
);

/** 章のあいだを行き来する並び。最初は親のページ */
export const ChapterNav = ({ path }: { path: string }) => {
  const parent = CHAPTERS.find((c) => c.path === path)?.parent ?? path;
  const list = chaptersOf(parent);
  if (list.length === 0) return null;
  return (
    <nav className={list.length > 5 ? 'chapters chapters--many' : 'chapters'} aria-label="このテーマのページ">
      <a href={parent} aria-current={path === parent ? 'page' : undefined}><LayoutList size={18} strokeWidth={1.75} aria-hidden="true" /><span>まとめ</span></a>
      {list.map((c) => (
        <a key={c.path} href={c.path} aria-current={path === c.path ? 'page' : undefined}><c.Icon size={18} strokeWidth={1.75} aria-hidden="true" /><span>{c.label}</span></a>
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
        <a href={n.prev.path} className="readnext__prev"><ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" /><span><small>前のページ</small><strong>{n.prev.label}</strong></span></a>
      ) : <span />}
      {parent && <a href={parent} className="readnext__up"><LayoutGrid size={20} strokeWidth={1.75} aria-hidden="true" /><span><small>1つ上のページ</small><strong>{upLabel}</strong></span></a>}
      {n.next ? (
        <a href={n.next.path} className="readnext__next"><n.next.Icon size={24} strokeWidth={1.5} aria-hidden="true" /><span><small>次のページ</small><strong>{n.next.label}</strong></span><ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" /></a>
      ) : <span />}
    </nav>
  );
};

/** 比較カードの印。ロゴは使わず、特徴が思い浮かぶアイコンを1件ずつ変える */
const OFFER_ICON: Partial<Record<AffKey, LucideIcon>> = {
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
      <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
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
                  <Check size={16} strokeWidth={2.25} aria-hidden="true" />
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
        <li key={item.name}>{item.path ? <a href={item.path}>{item.name}</a> : <span aria-current="page">{item.name}</span>}</li>
      ))}
    </ol>
  </nav>
  );
};

/** 税目のページは、写真の代わりに税目の絵を置く */
const IntroVisual = () => {
  const path = useContext(PathContext);
  const topic = useTopic();
  const Icon = TAX_ICON[/^\/zeikin\/([^/]+)\/$/.exec(path ?? '')?.[1] ?? ''];
  return Icon ? (
    <span className="intro__icon"><Icon size={64} strokeWidth={1.25} aria-hidden="true" /></span>
  ) : (
    <TopicPhoto name={topic} className="intro__photo" eager />
  );
};

export const Intro = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="intro">
    <IntroVisual />
    <div className="intro__body">
      <h1 className="intro__title">{title}</h1>
      {children}
    </div>
  </div>
);

export const Section = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <section className="doc__section" id={id}>
    <h2 className="doc__title">
      <HeadingIcon title={title} />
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
          <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
        </summary>
        <p>{f.a}</p>
      </details>
    ))}
  </div>
);
