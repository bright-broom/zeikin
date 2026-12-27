/*
 * 共働き・同棲の生活費の分け方（/tedori/seikatsuhi/）。
 * 手取りと負担額は計算の関数から出す。割り勘アプリ WARICA は、このサイトと同じ運営者が作っている（ページにも書く）。
 */
import { formatYen as yen } from '@utils';
import { LinkList, Section } from '../blocks';
import type { Faq } from '../blocks';
import { guidePage, NumTable, Steps, TextTable } from '../guide';
import { CALC_PATH, calcNenshu, SEIKATSUHI_PATH } from '../pages';
import type { PageSpec } from './types';
import { Sources } from './shared';

const WARICA_URL = 'https://warica.brightbroom.dpdns.org';
/** 例に使う、2人で1か月に使う生活費 */
const COST = 250_000;
const monthly = (man: number) => Math.round(calcNenshu(man).employee.takeHome.annual / 12 / 1_000) * 1_000;

/** 手取りの比率で分けた、1人目の負担額（1,000円単位） */
const shareByIncome = (a: number, b: number) => Math.round((COST * a) / (a + b) / 1_000) * 1_000;
/** 使えるお金が同じ額だけ残るようにした、1人目の負担額 */
const shareByRest = (a: number, b: number) => Math.min(COST, Math.max(0, COST / 2 + (a - b) / 2));

const PAIRS = [[400, 300], [500, 300], [500, 400], [600, 400], [700, 300]] as const;

const seikatsuhi = (): PageSpec => {
  const [a, b] = [monthly(500), monthly(300)];
  const income = shareByIncome(a, b);
  const rest = shareByRest(a, b);
  const faqs: Faq[] = [
    { q: '生活費は、額面と手取りのどちらで分けますか', a: '手取りで分けます。税金と社会保険料は年収が上がるほど割合が増えるため、額面の比率で分けると、年収の高い人の負担が重くなります。' },
    { q: 'ボーナスは比率に入れますか', a: '毎月の生活費は、毎月の手取りだけで比率を決めると続けやすくなります。旅行や家電などの大きな出費は、ボーナスを含めた1年の手取りで分ける方法があります。' },
    { q: '生活費を多く出すと、贈与税がかかりますか', a: '夫婦や親子など扶養の義務がある人の間で、生活費として必要なときに渡して使い切るお金には、贈与税はかかりません。渡したお金を貯金や投資に回すと、対象になります。結婚していない2人は扶養の義務がある人に入らないので、この扱いを前提にせず、立て替えた分の精算として記録を残しておくと説明しやすくなります。' },
    { q: '比率はいつ見直しますか', a: '昇給、転職、産休や育休、住民税が変わる6月など、手取りが変わったときに見直します。' },
  ];
  return guidePage({
    path: SEIKATSUHI_PATH,
    title: '共働き・同棲の生活費の分け方｜手取りの比率で割る計算と早見表',
    h1: '共働き・同棲の生活費の分け方',
    description: '共働きや同棲の生活費を、半分ずつ、手取りの比率、残るお金をそろえる方法の3つで比べます。年収の組み合わせごとの負担額の早見表と、立て替えの精算のしかたも。',
    lead: `2人の手取りが違うときは、手取りの比率で分けると、負担の重さがそろいます。年収500万円と300万円で生活費が月${yen(COST)}円なら、${yen(income)}円と${yen(COST - income)}円です。`,
    faqs,
    body: (
      <>
        <Section title="3つの分け方">
          <NumTable
            caption={`年収500万円と300万円、生活費が月${yen(COST)}円の例`}
            head={['分け方', '500万円の人', '300万円の人', '残るお金の差']}
            rows={[
              ['半分ずつ', `${yen(COST / 2)}円`, `${yen(COST / 2)}円`, `${yen(a - b)}円`],
              ['手取りの比率', `${yen(income)}円`, `${yen(COST - income)}円`, `${yen(Math.abs(a - income - (b - COST + income)))}円`],
              ['残るお金をそろえる', `${yen(rest)}円`, `${yen(COST - rest)}円`, '0円'],
            ]}
          />
          <p>手取りは、月{yen(a)}円と{yen(b)}円で計算しています（1,000円単位）。どれが正しいということはなく、2人が納得できる方法を選びます。</p>
        </Section>
        <Section title="年収の組み合わせごとの負担額">
          <NumTable
            caption={`生活費が月${yen(COST)}円のとき、手取りの比率で分けた額`}
            head={['2人の年収', '手取り（月）', '1人目の負担', '2人目の負担']}
            rows={PAIRS.map(([x, y]) => {
              const [p, q] = [monthly(x), monthly(y)];
              const share = shareByIncome(p, q);
              return [`${x}万円と${y}万円`, `${yen(p)}円と${yen(q)}円`, `${yen(share)}円`, `${yen(COST - share)}円`];
            })}
          />
          <p>独身・賞与なしの会社員として計算した目安です。自分の数字は<a href={CALC_PATH}>給与明細の計算</a>で出せます。</p>
        </Section>
        <Section title="比率の決め方">
          <Steps
            items={[
              { title: '2人の手取りを出す', text: '給与明細の差引支給額を見ます。残業で毎月変わるなら、3か月の平均にします。' },
              { title: '一緒に払うものを決める', text: '家賃、食費、光熱費、日用品など。携帯代や趣味のお金は、それぞれで払うと決めておくと迷いません。' },
              { title: '手取りの比率で分ける', text: '生活費 × 自分の手取り ÷ 2人の手取りの合計。計算しやすいように、6対4のような切りのよい比率にそろえても構いません。' },
              { title: '月に1度、立て替えを精算する', text: '先に払った人がいれば、負担する額との差だけを送ります。' },
            ]}
          />
        </Section>
        <Section title="立て替えを比率で精算するアプリ">
          <p>
            買い物のたびに払う人が違うと、月末の精算が面倒になります。<a href={`${WARICA_URL}/about`}>割り勘アプリ WARICA</a>は、支払いを1件ずつ記録すると、決めた比率で分けて、どちらがいくら送ればよいかを出します。無料で、会員登録も広告もありません。iPhone とブラウザで使えます。
          </p>
          <p className="doc__note">WARICA は、ZEIKIN と同じ運営者が作っているアプリです。</p>
          <TextTable
            head={['場面', '使い方']}
            rows={[
              ['毎月の生活費', '割り方で「比率」を選び、手取りの比率を入れる'],
              ['片方だけが使ったもの', '割り勘に含める人から、使っていない人を外す'],
              ['旅行や友だちとの食事', '人数を増やして、別のイベントとして記録する'],
            ]}
          />
          <LinkList
            items={[
              { href: `${WARICA_URL}/`, label: 'WARICA をブラウザで使う' },
              { href: `${WARICA_URL}/guide/keisha`, label: '比率をつけた割り勘の計算例' },
            ]}
          />
        </Section>
        <Sources keys={['zoyoSeikatsuhi']} />
      </>
    ),
  });
};

export const seikatsuhiPages = (): PageSpec[] => [seikatsuhi()];
