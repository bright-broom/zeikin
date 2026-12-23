/* eslint-disable react-refresh/only-export-components -- ビルドのときだけ使う */
import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import {
  MessagesSquare,
  PiggyBank,
  ScanLine,
  Briefcase,
  BookOpenCheck,
  Building2,
  Calculator,
  CalendarClock,
  Check,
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

/*
 * 文章のページで使う、絵とアイコンの部品。見出しとリンクのアイコンは、言葉と URL から自動で決める。
 */

/** いま書き出しているページの分野。entry-server.tsx が渡す */
export const TopicContext = createContext<TopicImage>('salary');
export const useTopic = () => useContext(TopicContext);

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
  [/^(目的|分野)から/, Compass],
  [/から計算/, Calculator],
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

export const HeadingIcon = ({ title }: { title: string }) => {
  const Icon = HEADING_ICONS.find(([re]) => re.test(title))?.[1] ?? ClipboardList;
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
  return (
    <ul className={plain ? 'links links--plain' : tiles ? 'links links--tiles' : 'links'}>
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
  gtax: FileText,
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
