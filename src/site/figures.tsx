/*
 * 図。文章や表の代わりに、割合・時期・場所・段の高さを形で見せる。
 * 数字は計算の関数と、金利・税率のデータから出す。色は手取り＝青、社会保険＝水色、税金＝珊瑚（docs/design.md）。
 */
import type { ReactNode } from 'react';
import { ArrowRight, Banknote, Building2, Gift, HeartPulse, House, Landmark, Mailbox, FilePen, ReceiptText, ShoppingBag, Umbrella, Users, Wallet, Hammer, PiggyBank, KeyRound, Car, Weight, Fuel, Undo2 } from '@icons';
import type { IconType } from '@icons';
import { INCOME_TAX_BRACKETS, MAN, PREFECTURES, splitDeductions } from '@domain/tax';
import type { Prefecture, TaxCalculationResult } from '@domain/tax';
import { BANKS, POLICY_RATES } from '@domain/banks';
import type { BankGroup } from '@domain/banks';
import { getTaxCatalogStats, JAPAN_TAXES } from '@domain/taxes';
import * as P from './pages';
import { CATEGORY_PATH } from './tree';

const yen = (n: number) => n.toLocaleString('ja-JP');

const Figure = ({ caption, children, className = '' }: { caption: ReactNode; children: ReactNode; className?: string }) => (
  <figure className={`fig ${className}`}>
    {children}
    <figcaption>{caption}</figcaption>
  </figure>
);

/* ───────── 給与明細の地図（トップ） ───────── */

/** 給与明細の1行ずつが、説明のページへの入口になっている */
export const PayslipMap = () => {
  const e = P.calcGekkyu(30).employee;
  const { tax, insurance } = splitDeductions(e, 'monthly');
  const rows: { href: string; label: string; amount: number; kind: 'tax' | 'ins'; Icon: IconType }[] = [
    { href: P.taxDetailPath('shotokuzei'), label: '所得税', amount: e.incomeTax.monthly, kind: 'tax', Icon: Landmark },
    { href: P.JUMINZEI_PATH, label: '住民税', amount: e.residentTax.monthly, kind: 'tax', Icon: House },
    { href: P.SHAKAIHOKEN_PATH, label: '健康保険', amount: e.healthInsurance.monthly + (e.childSupport?.monthly ?? 0), kind: 'ins', Icon: HeartPulse },
    { href: P.SHAKAIHOKEN_PATH, label: '厚生年金', amount: e.pensionInsurance?.monthly ?? 0, kind: 'ins', Icon: Umbrella },
    { href: P.SHAKAIHOKEN_PATH, label: '雇用保険', amount: e.employmentInsurance.monthly, kind: 'ins', Icon: Hammer },
  ];
  const pct = (n: number) => (n / e.grossIncome.monthly) * 100;
  return (
    <div className="slipmap">
      <p className="slipmap__head">
        <ReceiptText size={20} aria-hidden="true" />
        <span>給与明細</span>
        <small>月給30万円の例</small>
      </p>
      <a href={P.gekkyuPath(30)} className="slipmap__row">
        <Banknote size={20} aria-hidden="true" />
        <span>総支給額</span>
        <b className="num">{yen(e.grossIncome.monthly)}</b>
      </a>
      <div className="slipmap__bar" role="img" aria-label={`手取り${Math.round(pct(e.takeHome.monthly))}%、税金${Math.round(pct(tax))}%、社会保険${Math.round(pct(insurance))}%`}>
        <i style={{ width: `${pct(e.takeHome.monthly)}%` }} />
        <i className="is-tax" style={{ width: `${pct(tax)}%` }} />
        <i className="is-ins" style={{ width: `${pct(insurance)}%` }} />
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.label}>
            <a href={r.href} className={`slipmap__row is-${r.kind}`}>
              <r.Icon size={20} aria-hidden="true" />
              <span>{r.label}</span>
              <b className="num">−{yen(r.amount)}</b>
            </a>
          </li>
        ))}
      </ul>
      <a href={P.CALC_PATH} className="slipmap__row slipmap__net">
        <Wallet size={22} aria-hidden="true" />
        <span>手取り</span>
        <b className="num">{yen(e.takeHome.monthly)}円</b>
      </a>
    </div>
  );
};

/* ───────── 給料の内訳の帯 ───────── */

/** 額面を、手取り・税金・社会保険の実際の金額で1本の帯に分ける */
export const PaySplit = ({ result, period = 'annual', subject }: { result: TaxCalculationResult; period?: 'monthly' | 'annual'; subject: string }) => {
  const e = result.employee;
  const { tax, insurance } = splitDeductions(e, period);
  const gross = e.grossIncome[period];
  const share = (amount: number) => Math.round((amount / gross) * 100);
  const kinds = [
    { k: 'net', label: '手取り', amount: gross - tax - insurance, pct: 100 - share(tax) - share(insurance) },
    { k: 'tax', label: '税金', amount: tax, pct: share(tax) },
    { k: 'ins', label: '社会保険', amount: insurance, pct: share(insurance) },
  ];
  return (
    <Figure caption={`${subject}の${period === 'annual' ? '1年分' : '1か月分'}の内訳`}>
      <div className="paysplit">
        <div className="paysplit__bar" aria-hidden="true">
          {kinds.map(({ k, amount }) => <i key={k} className={`is-${k}`} style={{ flexGrow: amount }} />)}
        </div>
        <ul>
          {kinds.map(({ k, label, amount, pct }) => (
            <li key={k} className={`is-${k}`}>
              <span>{label}</span>
              <b className="num">{yen(amount)}円</b>
              <small>{pct}%</small>
            </li>
          ))}
        </ul>
      </div>
    </Figure>
  );
};

/* ───────── 日本地図（タイル） ───────── */

/** 列, 行。形は略している */
const TILE: Record<Prefecture, [number, number]> = {
  北海道: [12, 1], 青森県: [12, 3], 秋田県: [11, 4], 岩手県: [12, 4], 山形県: [11, 5], 宮城県: [12, 5],
  石川県: [8, 6], 富山県: [9, 6], 新潟県: [10, 6], 福島県: [11, 6],
  福井県: [8, 7], 長野県: [9, 7], 群馬県: [10, 7], 栃木県: [11, 7], 茨城県: [12, 7],
  山口県: [2, 8], 島根県: [3, 8], 鳥取県: [4, 8], 兵庫県: [5, 8], 京都府: [6, 8], 滋賀県: [7, 8], 岐阜県: [8, 8], 山梨県: [9, 8], 埼玉県: [10, 8], 東京都: [11, 8], 千葉県: [12, 8],
  広島県: [3, 9], 岡山県: [4, 9], 大阪府: [5, 9], 奈良県: [6, 9], 三重県: [7, 9], 愛知県: [8, 9], 静岡県: [9, 9], 神奈川県: [10, 9],
  佐賀県: [0, 9], 福岡県: [1, 9], 和歌山県: [6, 10],
  長崎県: [0, 10], 熊本県: [1, 10], 大分県: [2, 10], 愛媛県: [3, 11], 香川県: [4, 11],
  鹿児島県: [1, 11], 宮崎県: [2, 11], 高知県: [3, 12], 徳島県: [4, 12], 沖縄県: [0, 13],
};
const shortPref = (p: string) => (p === '北海道' ? '北海' : p.slice(0, 2));

/** 下に同じリンクの一覧を置くので、地図のほうは読み上げとキーボードから外す */
const TileMap = ({ tile }: { tile: (p: Prefecture) => { href: string; tone: string; title: string } }) => (
  <div className="tilemap" aria-hidden="true">
    {PREFECTURES.map((p) => {
      const [c, r] = TILE[p];
      const { href, tone, title } = tile(p);
      return (
        <a key={p} href={href} title={title} tabIndex={-1} className={`tone-${tone}`} style={{ gridColumn: c + 1, gridRow: r }}>
          {shortPref(p)}
        </a>
      );
    })}
  </div>
);

export const healthRateOf = (prefecture: Prefecture) => P.calcGekkyu(30, { prefecture }).basis.healthRate * 100;

export const HealthRateMap = () => {
  const rates = PREFECTURES.map((p) => ({ p, rate: healthRateOf(p) })).sort((a, b) => a.rate - b.rate);
  const tone = (p: Prefecture) => String(Math.min(4, Math.floor((rates.findIndex((r) => r.p === p) / rates.length) * 5)));
  const [low, high] = [rates[0], rates[rates.length - 1]];
  return (
    <Figure caption={`協会けんぽの健康保険料率。いちばん低いのは${low.p}の${low.rate.toFixed(2)}%、いちばん高いのは${high.p}の${high.rate.toFixed(2)}%です。場所の形は略しています。`}>
      <TileMap tile={(p) => ({ href: P.prefecturePath(p), tone: tone(p), title: `${p} ${healthRateOf(p).toFixed(2)}%` })} />
      <p className="tilemap__legend"><span>低い</span>{['0', '1', '2', '3', '4'].map((t) => <i key={t} className={`tone-${t}`} />)}<span>高い</span></p>
    </Figure>
  );
};

const REGION: Record<string, BankGroup> = {};
for (const b of BANKS) if (!['city', 'net', 'trust'].includes(b.group)) REGION[b.pref] ??= b.group;

export const BankMap = () => (
  <Figure caption="地図の色が、下の地域の分け方です。場所の形は略しています。">
    <TileMap
      tile={(p) => {
        const g = REGION[p] ?? 'kanto';
        return { href: `${P.KINRI_BANK_PATH}${g}/`, tone: `r-${g}`, title: p };
      }}
    />
  </Figure>
);

/* ───────── 横の棒 ───────── */

export const Bars = ({ rows, caption, unit }: { rows: { label: string; value: number; show: string; href?: string }[]; caption: string; unit?: string }) => {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <Figure caption={caption}>
      <ul className="bars">
        {rows.map((r) => (
          <li key={r.label}>
            <span>{r.href ? <a href={r.href}>{r.label}</a> : r.label}</span>
            <i style={{ width: `${(r.value / max) * 100}%` }} />
            <b className="num">{r.show}{unit}</b>
          </li>
        ))}
      </ul>
    </Figure>
  );
};

/* ───────── 時期の線 ───────── */

export interface TimelineItem {
  when: string;
  title: string;
  href?: string;
  Icon: IconType;
}
export const Timeline = ({ items, caption }: { items: TimelineItem[]; caption: string }) => (
  <Figure caption={caption}>
    <ol className="timeline">
      {items.map((i) => (
        <li key={i.when + i.title}>
          <span className="timeline__dot"><i.Icon size={22} aria-hidden="true" /></span>
          <b className="num">{i.when}</b>
          {i.href ? <a href={i.href}>{i.title}</a> : <span>{i.title}</span>}
        </li>
      ))}
    </ol>
  </Figure>
);

export const DEADLINES: TimelineItem[] = [
  { when: '12月31日', title: 'ふるさと納税の支払い', href: P.FURUSATO_PATH, Icon: Gift },
  { when: '1月10日', title: 'ワンストップ特例の申請', href: P.ONESTOP_PATH, Icon: Mailbox },
  { when: '2月16日〜3月15日', title: '確定申告', href: P.KAKUTEI_HUB_PATH, Icon: FilePen },
  { when: '4月1日', title: '食料品の消費税が1%に', href: P.CHANGE_2027_PATH, Icon: ShoppingBag },
];

/* ───────── 年収の壁 ───────── */

/** 年収の目盛りの上に、壁を高さの違う板で立てる。高さは順番だけを表す */
export const WallFigure = () => {
  const walls = [
    { at: 119, label: '119万円', what: '住民税', k: 'tax' },
    { at: 130, label: '130万円', what: '家族の社会保険', k: 'ins' },
    { at: 136, label: '136万円', what: '家族の扶養控除', k: 'tax' },
    { at: 178, label: '178万円', what: '所得税', k: 'tax' },
  ];
  const x = (v: number) => 30 + ((v - 100) / 90) * 640;
  const H = [60, 120, 165, 200];
  return (
    <Figure caption="この年収を超えると、かかるものや受けられる控除が変わります。勤め先の社会保険は年収ではなく、週20時間以上働くかどうかで決まります。">
      <svg viewBox="0 0 700 260" className="svgfig" role="img" aria-label="年収の壁：119万円で住民税、130万円で家族の社会保険、136万円で家族の扶養控除、178万円で所得税">
        <line x1="20" x2="690" y1="226" y2="226" className="ln" />
        {[100, 120, 140, 160, 180].map((v) => (
          <text key={v} x={x(v)} y="250" className="t-s" textAnchor="middle">{v}万</text>
        ))}
        {walls.map((w, i) => {
          const left = i < 2 && i !== 1;
          return (
            <g key={w.at} className={`is-${w.k}`}>
              <rect x={x(w.at) - 4} y={226 - H[i]} width="8" height={H[i]} />
              <text x={left ? x(w.at) - 12 : x(w.at) + 12} y={226 - H[i] + 14} textAnchor={left ? 'end' : 'start'} className="t-b">{w.label}</text>
              <text x={left ? x(w.at) - 12 : x(w.at) + 12} y={226 - H[i] + 42} textAnchor={left ? 'end' : 'start'} className="t-s">{w.what}</text>
            </g>
          );
        })}
      </svg>
    </Figure>
  );
};

/* ───────── 所得税の階段 ───────── */

export const TaxStairs = () => {
  const n = INCOME_TAX_BRACKETS.length;
  const w = 660 / n;
  return (
    <Figure caption="高い税率がかかるのは、段を超えた分だけです。">
      <svg viewBox="0 -18 700 312" className="svgfig" role="img" aria-label="所得税の税率は5%から45%までの7段階">
        {INCOME_TAX_BRACKETS.map((b, i) => {
          const h = 24 + b.rate * 400;
          const from = i === 0 ? 0 : INCOME_TAX_BRACKETS[i - 1].upTo;
          return (
            <g key={b.rate} className="is-tax">
              <rect x={20 + i * w} y={228 - h} width={w - 4} height={h} />
              <text x={20 + i * w + w / 2 - 2} y={228 - h - 8} textAnchor="middle" className="t-b">{Math.round(b.rate * 100)}%</text>
              <text x={20 + i * w} y="250" className="t-s">{i === 0 ? '0' : `${yen(Math.round(from / MAN))}万`}</text>
            </g>
          );
        })}
        <line x1="16" x2="690" y1="229" y2="229" className="ln" />
        <text x="690" y="284" textAnchor="end" className="t-s">課税所得（円）</text>
      </svg>
    </Figure>
  );
};

/* ───────── 政策金利の推移 ───────── */

export const PolicyChart = () => {
  const pts = POLICY_RATES.map((r) => {
    const [, y, m] = /(\d+)年(\d+)月/.exec(r.month)!;
    return { t: Number(y) * 12 + Number(m), v: Number.parseFloat(r.rate.split('〜').pop()!), label: r.month };
  });
  const [t0, t1] = [pts[0].t - 1, pts[pts.length - 1].t + 2];
  const x = (t: number) => 76 + ((t - t0) / (t1 - t0)) * 590;
  const y = (v: number) => 220 - (v / 1.75) * 190;
  let d = `M${x(pts[0].t)},${y(pts[0].v)}`;
  for (const p of pts.slice(1)) d += `H${x(p.t)}V${y(p.v)}`;
  d += `H${x(t1)}`;
  return (
    <Figure caption="日本銀行の政策金利（無担保コールレートの目標）。2024年3月から上がり続けています。">
      <svg viewBox="0 0 700 260" className="svgfig" role="img" aria-label={`政策金利は${pts[0].label}の0.1%以下から${pts[pts.length - 1].label}の${pts[pts.length - 1].v}%へ上がった`}>
        {[0, 0.5, 1, 1.5].map((v) => (
          <g key={v}><line x1="76" x2="690" y1={y(v)} y2={y(v)} className="grid" /><text x="68" y={y(v) + 5} textAnchor="end" className="t-s">{v.toFixed(1)}%</text></g>
        ))}
        <path d={d} className="stroke-net" />
        {pts.map((p) => <circle key={p.t} cx={x(p.t)} cy={y(p.v)} r="5" className="dot" />)}
        {pts.map((p, i) => (i === 0 || i === pts.length - 1 || i === 3 ? <text key={p.t} x={x(p.t)} y="254" textAnchor="middle" className="t-s">{p.label}</text> : null))}
        <text x={x(pts[pts.length - 1].t) - 10} y={y(pts[pts.length - 1].v) - 10} textAnchor="end" className="t-b">{pts[pts.length - 1].v.toFixed(2)}%</text>
      </svg>
    </Figure>
  );
};

/* ───────── 税金の分かれ方 ───────── */

export const TaxTree = () => {
  const s = getTaxCatalogStats();
  const count = (c: 'income' | 'asset' | 'consumption' | 'other') => JAPAN_TAXES.filter((t) => t.category === c).length;
  const to = [
    { Icon: Landmark, name: '国', n: s.byAuthority.national, eg: '所得税、消費税' },
    { Icon: Building2, name: '都道府県', n: s.byAuthority.prefectural, eg: '自動車税、事業税' },
    { Icon: Users, name: '市区町村', n: s.byAuthority.municipal, eg: '固定資産税、入湯税' },
  ];
  const kinds = [
    { c: 'income' as const, name: '所得' },
    { c: 'asset' as const, name: '財産' },
    { c: 'consumption' as const, name: '買い物や利用' },
    { c: 'other' as const, name: '契約や輸入など' },
  ];
  const max = Math.max(...kinds.map((k) => count(k.c)));
  return (
    <Figure caption={`${s.total}種の内訳。課税が止まっている${s.suspended}種と、2026年3月末に廃止された${s.abolished}種を含みます。`}>
      <div className="taxtree">
        <div>
          <p className="taxtree__q">どこに納めるか</p>
          <ul className="taxtree__to">
            {to.map((t) => (
              <li key={t.name}><t.Icon size={34} aria-hidden="true" /><b>{t.name}</b><span className="num">{t.n}種</span><small>{t.eg}</small></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="taxtree__q">何にかかるか</p>
          <ul className="bars">
            {kinds.map((k) => (
              <li key={k.c}><span><a href={CATEGORY_PATH[k.c]}>{k.name}</a></span><i style={{ width: `${(count(k.c) / max) * 100}%` }} /><b className="num">{count(k.c)}種</b></li>
            ))}
          </ul>
        </div>
      </div>
    </Figure>
  );
};

/* ───────── 順番に引いて残る図 ───────── */

export const Remainder = ({ rows, caption }: { rows: { label: string; value: number; kind: 'gross' | 'cost' | 'tax' | 'ins' | 'net' }[]; caption: string }) => {
  const total = rows[0].value;
  let left = total;
  return (
    <Figure caption={caption}>
      <ul className="remain">
        {rows.map((r) => {
          const start = r.kind === 'gross' || r.kind === 'net' ? 0 : left - r.value;
          if (r.kind !== 'gross' && r.kind !== 'net') left -= r.value;
          return (
            <li key={r.label} className={`is-${r.kind}`}>
              <span>{r.label}</span>
              <div><i style={{ marginLeft: `${(start / total) * 100}%`, width: `${(r.value / total) * 100}%` }} /></div>
              <b className="num">{r.kind === 'gross' || r.kind === 'net' ? '' : '−'}{yen(Math.round(r.value / MAN))}万円</b>
            </li>
          );
        })}
      </ul>
    </Figure>
  );
};

/* ───────── 家にかかる税金の時期 ───────── */

export const HouseTimeline = () => (
  <Timeline
    caption="家を買ってからの税金の順番"
    items={[
      { when: '契約', title: '印紙税', href: P.taxDetailPath('inshizei'), Icon: ReceiptText },
      { when: '引き渡し', title: '登録免許税', href: P.taxDetailPath('toroku-menkyozei'), Icon: FilePen },
      { when: '数か月後', title: '不動産取得税', href: P.taxDetailPath('fudosan-shutokuzei'), Icon: House },
      { when: '翌年', title: '住宅ローン控除の申告', href: P.KAKUTEI_HOUSING_PATH, Icon: Gift },
      { when: '毎年', title: '固定資産税', href: P.taxDetailPath('koteishisanzei'), Icon: Landmark },
    ]}
  />
);

/* ───────── 車にかかる税金の場面 ───────── */

export const CarTimeline = () => (
  <Timeline
    caption="車を買ってから手放すまで"
    items={[
      { when: '買うとき', title: '消費税', href: P.CAR_BUY_PATH, Icon: KeyRound },
      { when: '毎年5月', title: '自動車税・軽自動車税', href: P.CAR_TAX_PATH, Icon: Car },
      { when: '車検', title: '自動車重量税', href: P.SHAKEN_PATH, Icon: Weight },
      { when: '走るとき', title: '燃料の税金', href: P.FUEL_PATH, Icon: Fuel },
      { when: '手放すとき', title: '戻る税金の手続き', href: `${P.CAR_TAX_PATH}tsukiwari/`, Icon: Undo2 },
    ]}
  />
);

/* ───────── ふるさと納税のお金の動き ───────── */

export const FurusatoFlow = ({ limit }: { limit: number }) => (
  <Figure caption={`年収500万円・独身の人が、上限の${yen(limit)}円を寄附した場合`}>
    <ol className="flow">
      <li><Wallet size={36} aria-hidden="true" /><b className="num">{yen(limit)}円</b><span>自治体に寄附する</span></li>
      <li aria-hidden="true" className="flow__arrow"><ArrowRight size={24} /></li>
      <li><Gift size={36} aria-hidden="true" /><b className="num">約{yen(Math.floor((limit * 0.3) / 100) * 100)}円分まで</b><span>返礼品を受け取る</span></li>
      <li aria-hidden="true" className="flow__arrow"><ArrowRight size={24} /></li>
      <li><PiggyBank size={36} aria-hidden="true" /><b className="num">{yen(limit - 2000)}円</b><span>税金が減る。負担は2,000円</span></li>
    </ol>
  </Figure>
);
