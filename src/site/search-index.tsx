/*
 * サイト内の検索と、上のメニューに使う一覧（/search.json）。public/site.js が、検索を開いたときに読む。
 * 金額ごとのページは入れない。「年収500万」のような言葉は、site.js が計算機へのリンクにする。
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { JAPAN_TAXES } from '@domain/taxes';
import type { PageSpec } from './content/types';
import { iconOf } from './pageIcon';
import * as P from './pages';
import { AREAS, areaOf, trailFor, treePaths } from './tree';

/** 読みと、言いかえ。題名や説明に出てこない言葉だけを書く */
const WORDS: Record<string, string> = {
  [P.CALC_PATH]: 'てどり きゅうよ けいさん 手取り 給与 月給 年収 額面 給料',
  [P.BONUS_PATH]: 'ぼーなす しょうよ 賞与 冬 夏',
  [P.SHINSOTSU_PATH]: 'しんそつ 初任給',
  [P.ZANGYO_PATH]: 'ざんぎょう 時間外 割増 深夜 休日出勤',
  [P.TENSHOKU_PATH]: 'てんしょく',
  [P.TAISHOKUKIN_PATH]: 'たいしょくきん',
  [P.SHITSUGYO_PATH]: 'しつぎょう 失業手当 雇用保険 ハローワーク 無職 クビ 解雇',
  [P.IKUKYU_PATH]: 'いくきゅう 育児休業 パパ 産休',
  [P.SHOBYO_PATH]: 'しょうびょう 病気 休職 けが うつ',
  [P.SHUSSAN_PATH]: 'しゅっさん 産休 妊娠 出産',
  [P.KOGAKU_PATH]: 'こうがくりょうようひ 入院 手術 限度額',
  [P.ZAISHOKU_PATH]: 'ざいしょく 年金 働きながら 65歳',
  [P.DATTAI_PATH]: 'だったいいちじきん 外国人 帰国 年金 返金 nenkin pension refund',
  [P.TAISHOKU_PATH]: 'たいしょく 退職 辞める 会社を辞めた 任意継続 国保',
  [P.KABE_PATH]: 'かべ 扶養 パート 103万 106万 130万 150万 160万 178万 年収の壁',
  [P.SHAKAIHOKEN_PATH]: 'しゃかいほけん 健康保険 厚生年金',
  [P.GENSEN_PATH]: 'げんせん 年末調整',
  [P.CHANGE_2027_PATH]: 'らいねん 2027 来年 食料品 消費税 1%',
  [P.SHIENKIN_PATH]: 'しえんきん 給付金 給付',
  [P.KAKUTEI_PATH]: 'かくていしんこく 必要か',
  [P.KAKUTEI_HUB_PATH]: 'かくていしんこく 期限 いつまで',
  [P.KANPU_PATH]: 'かんぷ 戻る 還付金 返ってくる 年の途中 退職',
  [P.KIGENGO_PATH]: 'むしんこく 無申告 遅れた 忘れた 延滞税 加算税',
  [P.NENKIN_PATH]: 'ねんきん 老後 年金',
  [P.HAIGUSHA_PATH]: 'はいぐうしゃ 配偶者 妻 夫 扶養 専業主婦',
  [P.GAKUSEI_PATH]: 'がくせい バイト 大学生 高校生 扶養',
  [P.FURIMA_PATH]: 'めるかり メルカリ ラクマ ヤフオク 転売 不用品',
  [P.FURUSATO_PATH]: 'ふるさとのうぜい 返礼品 上限',
  [P.ONESTOP_PATH]: 'わんすとっぷ ふるさと納税 申請書',
  [P.IRYOUHI_PATH]: 'いりょうひ 病院 薬 歯医者 矯正 10万円',
  [P.IDECO_PATH]: 'いでこ 個人型確定拠出年金 老後',
  [P.HOUSING_LOAN_PATH]: 'じゅうたくろーん 減税 13年 家',
  [P.KAKUTEI_HOUSING_PATH]: 'じゅうたくろーん 初年度 1年目 家を買った',
  [P.HOME_BUDGET_PATH]: 'じゅうたくろーん いくら借りられる 家 マンション 予算',
  [P.FREELANCE_PATH]: 'ふりーらんす 個人事業主 自営業',
  [P.FUKUGYO_PATH]: 'ふくぎょう 会社にばれる 20万円 ダブルワーク',
  [P.KOKUHO_PATH]: 'こくほ 国保 こくみんけんこうほけん',
  [P.INVOICE_PATH]: 'いんぼいす 2割特例 免税事業者',
  [P.HOUJINKA_PATH]: 'ほうじんか 会社設立 マイクロ法人 法人成り',
  [P.TOUSHI_PATH]: 'にーさ NISA 株 投資 配当 特定口座',
  [P.CRYPTO_TAX_PATH]: 'かそうつうか ビットコイン 仮想通貨 BTC',
  [P.KINRI_BANK_PATH]: 'よきん 定期 普通預金 利率',
  [P.KINRI_LOAN_PATH]: 'へんどうきんり フラット35 固定金利',
  [P.JUMINZEI_PATH]: 'じゅうみんぜい 市民税 県民税 6月',
  [P.SEIKATSUHI_PATH]: 'せいかつひ 同棲 割り勘 折半 共働き',
  [P.NAVI_PATH]: 'どうすれば 手続き 退職 出産 相続 引っ越し',
  [P.QA_PATH]: 'しつもん FAQ',
  [P.SUPPORT_PATH]: '問い合わせ 連絡 運営者',
};

/** 絵の線と面。アイコンの部品を1度だけ書き出して、path の形を取り出す */
const shapeOf = (html: string) => {
  const paths = [...html.matchAll(/<path([^>]*)>/g)].map((m) => ({ d: / d="([^"]+)"/.exec(m[1])![1], soft: m[1].includes('opacity') }));
  return [paths.find((p) => !p.soft)!.d, paths.find((p) => p.soft)?.d ?? ''];
};

export const renderSearchIndex = (pages: readonly PageSpec[], calc: ReadonlySet<string>): string => {
  const specs = new Map(pages.map((p) => [p.path, p]));
  const names = new Map<unknown, number>();
  const icons: string[][] = [];
  const iconId = (path: string) => {
    const Icon = iconOf(path);
    if (!names.has(Icon)) {
      names.set(Icon, icons.length);
      icons.push(shapeOf(renderToStaticMarkup(<Icon />)));
    }
    return names.get(Icon)!;
  };
  const kana = new Map(JAPAN_TAXES.map((t) => [P.taxDetailPath(t.slug), `${t.kana} ${t.scenes.join(' ')}`]));
  const texts = new Map(AREAS.flatMap((a) => a.groups.flatMap((g) => g.items.map((i) => [i.path, i.text] as const))));
  const extra = [P.METHOD_PATH, P.POLICY_PATH, P.SUPPORT_PATH, P.SEISAKU_PATH, P.EMBED_PATH];
  const rows = [...treePaths(), ...extra].filter((path) => path !== '/' && specs.has(path)).map((path) => {
    const spec = specs.get(path)!;
    const title = spec.title.split('｜')[0];
    const trail = trailFor(path, title);
    const label = trail?.at(-1)?.name ?? title;
    const chapter = trail && trail.length > 3 ? `${trail.at(-2)!.name}・` : '';
    // 名前、分野、絵、計算できるか、ひとこと、題名と説明、読みと言いかえ
    return [path, label, `${chapter}${areaOf(path)?.name ?? 'サイトの案内'}`, iconId(path), calc.has(path) ? 1 : 0, texts.get(path) ?? '', `${title} ${spec.description}`, `${kana.get(path) ?? ''} ${WORDS[path] ?? ''}`];
  });
  return JSON.stringify({ icons, calc: iconId(P.CALC_PATH), pages: rows });
};
