import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildPages } from './content';
import { IDECO_JOB_SLUGS, idecoJobPath, BONUS_AMOUNT_LIST, bonusAmountPath, BONUS_PATH, JIKYU_LIST, jikyuPath, calcGekkyu, calcSalary, CRYPTO_TAX_PATH, EN_HOME_PATH, EN_SALARY_LIST, EN_TAXES_PATH, FAMILY_NENSHU_LIST, familyNenshuPath, FREELANCE_NENSHO_LIST, FUKUGYO_PATH, FUKUGYO_SHOTOKU_LIST, furusatoNenshuPath, GENSEN_PATH, ONESTOP_PATH, KAKUTEI_KOJIN_PATH, KAKUTEI_HOUSING_PATH, KAKUTEI_HUB_PATH, kakuteiFukugyoPath, aoiroPath, GEKKYU_LIST, gekkyuPath, HIKAKU_CARD_PATH, HIKAKU_CRYPTO_PATH, HIKAKU_FP_PATH, HIKAKU_FURUSATO_PATH, HIKAKU_HOUSING_PATH, HIKAKU_HUB_PATH, HIKAKU_KAIKEI_PATH, HIKAKU_SHOKEN_PATH, HIKAKU_TENSHOKU_PATH, HOUJINKA_PATH, HOUSING_LOAN_PATH, IDECO_PATH, IRYOUHI_PATH, KABE_PATH, KAKUTEI_PATH, KO_HOME_PATH, koSalaryPath, neighbors, NENSHU_LIST, prefecturePath, PT_HOME_PATH, requiredSalaryFor, SHINDAN_PATH, TAISHOKUKIN_PATH, TAX_CARD_PAY_PATH, taxDetailPath, TAXES_PATH, TEDORI_LIST, TENSHOKU_PATH, TOUSHI_PATH, VI_HOME_PATH, ZH_HOME_PATH, zhSalaryPath } from './pages';
import { JAPAN_TAXES } from '@domain/taxes';
import { renderDataFiles, renderLlms } from './data-files';
import { pageLd } from './ld';
import { calcNenshu } from './pages';
import { qaGroups } from './qa';
import { buildPeers, buildUnlisted, listedAlternates } from './indexing';
import { EXTRA } from './extra';
import { TITLES } from './titles';
import { AREAS, CHAPTERS, neighborsOf, parentOf, trailFor, treePaths } from './tree';
import { PREFECTURES } from '@domain/tax';
import { formatYen } from '@utils';

const pages = buildPages({ method: '<p>m</p>', policy: '<p>u</p>', privacy: '<p>p</p>', support: '<p>{{CONTACT}}</p>' });

describe('検索から来る人のためのページ', () => {
  it('URL・タイトル・説明が重ならない', () => {
    for (const key of ['path', 'title', 'description'] as const) {
      expect(new Set(pages.map((p) => p[key])).size).toBe(pages.length);
    }
  });

  it('月給・年収・フリーランス・日本の税金一覧と個別ページ・英語ページがすべてある', () => {
    expect(pages.length).toBe(
      GEKKYU_LIST.length +
        NENSHU_LIST.length * 2 +
        TEDORI_LIST.length +
        FREELANCE_NENSHO_LIST.length * 2 +
        FUKUGYO_SHOTOKU_LIST.length +
        BONUS_AMOUNT_LIST.length +
        JIKYU_LIST.length +
        IDECO_JOB_SLUGS.length +
        JAPAN_TAXES.length +
        EN_SALARY_LIST.length * 3 +
        FAMILY_NENSHU_LIST.length +
        PREFECTURES.length +
        // 単独のページ。フリーランスと会社員の違い、家の流れ・諸費用・維持費・売却・賃貸、家探しサイト、車の税金と保険（10）、2人の生活費の分け方、2027年度の税制改正大綱、働く人のお金（9）、申告・年金・医療費など（11）、状況別ナビを含む
        96 +
        // 脱退一時金（日本語・英語・中国語・ベトナム語・ポルトガル語）
        5 +
        CHAPTERS.length +
        // 計算機、分野の入口（6）、かかるもの別（4）、税金の一覧、早見表の入口（6）、社会保険料
        19,
    );
    const housing = pages.find((p) => p.path === KAKUTEI_HOUSING_PATH);
    expect(housing?.title).toContain('住宅ローン控除1年目の確定申告');
    expect(renderToStaticMarkup(<>{pages.find((p) => p.path === `${KAKUTEI_HOUSING_PATH}joken/`)?.bottom}</>)).toContain('2,000万円（3,000万円）');
    const kojin = pages.find((p) => p.path === KAKUTEI_KOJIN_PATH);
    expect(kojin?.title).toContain('はじめての確定申告');
    expect(renderToStaticMarkup(<>{pages.find((p) => p.path === `${KAKUTEI_KOJIN_PATH}aoiro/`)?.bottom}</>)).toContain('開業から2か月以内');
    expect(pages.find((p) => p.path === '/tedori/jutaku-yosan/')?.tool).toBe('home-budget');
    expect(pages.find((p) => p.path === GENSEN_PATH)?.tool).toBe('gensen');
    expect(pages.find((p) => p.path === '/2027/')?.tool).toBe('change-2027');
    expect(pages.find((p) => p.path === '/shienkin/')?.tool).toBe('shienkin');
    expect(renderToStaticMarkup(<>{pages.find((p) => p.path === '/tedori/nenshu-400man/')?.bottom}</>)).toContain('年収400万円でもらえる支援金の目安');
    expect(renderToStaticMarkup(<>{pages.find((p) => p.path === ONESTOP_PATH)?.top}</>)).toContain('2027年1月10日');
    expect(pages.find((p) => p.path === SHINDAN_PATH)?.diagnosis).toBe(true);
    expect(pages.find((p) => p.path === KAKUTEI_HUB_PATH)?.title).toContain('確定申告');
    expect(pages.find((p) => p.path === kakuteiFukugyoPath(20))?.description).toContain('不要');
    expect(pages.find((p) => p.path === kakuteiFukugyoPath(30))?.description).toContain('確定申告は必要');
    expect(pages.find((p) => p.path === aoiroPath(500))?.app).toBeDefined();
    expect(pages.find((p) => p.path === bonusAmountPath(50))?.title).toContain('ボーナス50万円の手取り');
    expect(pages.find((p) => p.path === jikyuPath(1200))?.title).toContain('時給1,200円');
    expect(pages.find((p) => p.path === idecoJobPath('jieigyo'))?.title).toContain('月7.5万円');
    expect(pages.find((p) => p.path === idecoJobPath('kaishain'))?.title).toContain('月6.2万円');
    const furusato500 = pages.find((p) => p.path === furusatoNenshuPath(500));
    expect(furusato500?.title).toContain('年収500万円のふるさと納税上限額');
    expect(renderToStaticMarkup(<>{furusato500?.bottom}</>)).toContain('rel="sponsored noopener noreferrer"');
    expect(pages.find((p) => p.path === HIKAKU_TENSHOKU_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_HOUSING_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_CRYPTO_PATH)).toBeDefined();
    expect(pages.filter((p) => p.focus === 'furusato').length).toBe(NENSHU_LIST.length + 1);
    const taxesPage = pages.find((p) => p.path === TAXES_PATH);
    expect(taxesPage?.path).toBe(TAXES_PATH);
    expect(pages.find((p) => p.path === '/zeikin/ichiran/')?.catalog).toBe(true);
    const incomeTaxPage = pages.find((p) => p.path === taxDetailPath('shotokuzei'));
    expect(incomeTaxPage?.title).toContain('所得税');
    const html = (path: string) => renderToStaticMarkup(<>{pages.find((p) => p.path === path)?.bottom}</>);
    expect(html(taxDetailPath('shotokuzei'))).toContain('所得税の税率（速算表）');
    expect(renderToStaticMarkup(<>{pages.find((p) => p.path === taxDetailPath('kokusai-kanko-ryokakuzei'))?.top}</>)).toContain('3,000円');
    expect(pages.find((p) => p.path === taxDetailPath('jidoshazei-kankyoseinowari'))?.title).toContain('廃止');
    expect(html(taxDetailPath('koteishisanzei'))).toContain('soumu.go.jp');
    expect(html(taxDetailPath('hojinzei'))).toContain('166.4万円');
    expect(html(taxDetailPath('shuzei'))).toContain('54.25円');
    expect(html(taxDetailPath('tabakozei'))).toContain('334.88円');
    expect(html('/zeikin/juminzei/')).toContain('119万円');
    expect(html('/tedori/nenshu-no-kabe/')).toContain('撤廃');
    expect(html(jikyuPath(1200))).toContain('週20時間の壁');
    expect(html('/kinri/ginko/kanto/')).toContain('八十二長野銀行');
    expect(html('/kinri/nozei/')).toContain('9.5%');
    expect(html('/kinri/jutaku-loan/')).toContain('3.85%');
    expect(pages.find((p) => p.path === '/kinri/risoku/')?.tool).toBe('deposit-interest');
    expect(html('/kuruma/shaken/')).toContain('45,260円');
    expect(html('/kuruma/jidoshazei/juka/')).toContain('45,400円');
    expect(html('/kuruma/hoken/jibaiseki/')).toContain('18,560円');
    expect(html('/kuruma/2028/')).toContain('法律が成立するまでは');
    // 働く人のお金：計算機があり、公式資料の額と合い、PR を出さない
    for (const [path, tool, text] of [
      ['/kyuyo/shitsugyo-hoken/', 'shitsugyo', '176,596円'], ['/kyuyo/ikukyu/', 'ikukyu', '201,000円'], ['/kyuyo/shobyo-teate/', 'shobyo', '200,010円'],
      ['/kyuyo/shussan-teate/', 'shussan', '98日分'], ['/kyuyo/zangyo/', 'zangyo', '39,063円'], ['/kyuyo/hyojun-hoshu/', undefined, '1,390,000円'],
    ] as const) {
      expect(pages.find((p) => p.path === path)?.tool, path).toBe(tool);
      expect(html(path), path).toContain(text);
      expect(html(path), path).not.toContain('rel="sponsored');
    }
    expect(html('/tedori/gekkyu-30man/')).toContain('時給に直すと');
    // 申告・年金・医療費・国民健康保険
    for (const [path, tool, text] of [
      ['/shinkoku/kanpu/', undefined, '2031年12月31日'], ['/shinkoku/kigengo/', undefined, '1,062,800円'], ['/shinkoku/haigusha/', undefined, '174万円まで'],
      ['/shinkoku/gakusei/', undefined, '197万円まで'], ['/shinkoku/ikura-modoru/', undefined, '特別障害者'], ['/shinkoku/furima/', undefined, '20万円を超えた'],
      ['/shinkoku/nenkin/', 'nenkin', '年155万円を超えたら'], ['/kyuyo/kogaku-ryoyohi/', 'kogaku', '92,940円'], ['/kyuyo/zaishoku-rorei/', 'zaishoku', '55万円'],
      ['/jigyo/invoice-tokurei/', 'invoice', '136,200円'], ['/jigyo/kokuho/', 'kokuho', '235,200円'],
    ] as const) {
      expect(pages.find((p) => p.path === path)?.tool, path).toBe(tool);
      expect(html(path), path).toContain(text);
    }
    const kaisei = html('/zeikin/kaisei-2027/');
    for (const text of ['まだ案です', '1,500万円', '485,000円', '100,000円', '38万円以上', '900円', '1万2,000円以下', 'href="/kuruma/2028/"', '20261225taikou.pdf']) expect(kaisei).toContain(text);
    expect(pages.find((p) => p.path === '/zeikin/kaisei-2027/')?.title).toContain('（案）');
    const consumptionTaxPage = pages.find((p) => p.path === taxDetailPath('shohizei'));
    expect(consumptionTaxPage?.tool).toBe('shohizei');
    expect(pages.find((p) => p.path === BONUS_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === KABE_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === FUKUGYO_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_HUB_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_KAIKEI_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_FURUSATO_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_SHOKEN_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_CARD_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === HIKAKU_FP_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === TAISHOKUKIN_PATH)?.tool).toBe('taishokukin');
    expect(pages.find((p) => p.path === TOUSHI_PATH)?.tool).toBe('toushi');
    expect(pages.find((p) => p.path === HOUSING_LOAN_PATH)?.tool).toBe('housing-loan');
    expect(pages.find((p) => p.path === CRYPTO_TAX_PATH)?.tool).toBe('crypto');
    expect(pages.find((p) => p.path === IRYOUHI_PATH)?.tool).toBe('medical');
    expect(pages.find((p) => p.path === KAKUTEI_PATH)?.tool).toBe('filing-check');
    expect(pages.find((p) => p.path === IDECO_PATH)?.tool).toBe('ideco');
    expect(pages.find((p) => p.path === TENSHOKU_PATH)?.tool).toBe('tenshoku');
    expect(pages.find((p) => p.path === TAX_CARD_PAY_PATH)?.tool).toBe('card-pay');
    expect(pages.find((p) => p.path === HOUJINKA_PATH)).toBeDefined();
    expect(pages.find((p) => p.path === familyNenshuPath(500))).toBeDefined();
    expect(pages.find((p) => p.path === prefecturePath('東京都'))).toBeDefined();
    expect(pages.find((p) => p.path === EN_HOME_PATH)?.lang).toBe('en');
    expect(pages.find((p) => p.path === ZH_HOME_PATH)?.lang).toBe('zh-Hans');
    expect(pages.find((p) => p.path === KO_HOME_PATH)?.lang).toBe('ko');
    expect(pages.find((p) => p.path === VI_HOME_PATH)?.lang).toBe('vi');
    expect(pages.find((p) => p.path === PT_HOME_PATH)?.lang).toBe('pt');
    expect(pages.find((p) => p.path === zhSalaryPath(5))?.lang).toBe('zh-Hans');
    expect(pages.find((p) => p.path === koSalaryPath(5))?.lang).toBe('ko');
    expect(pages.find((p) => p.path === EN_TAXES_PATH)?.lang).toBe('en');
    const home = pages.find((p) => p.path === '/')!;
    const homeBottomHtml = renderToStaticMarkup(<>{home.bottom}</>);
    for (const a of AREAS) expect(homeBottomHtml).toContain(`href="${a.path}"`);
    expect(homeBottomHtml).toContain(TAXES_PATH);
  });

  it('金額・都道府県のページの終わりに、登録の対象の代表だけを並べる', () => {
    const unlisted = buildUnlisted(NENSHU_LIST, PREFECTURES);
    const paths = new Set(pages.map((p) => p.path));
    for (const [path, { listed }] of buildPeers(NENSHU_LIST, PREFECTURES)) {
      expect(paths.has(path), path).toBe(true);
      for (const { href, label } of listed) {
        expect(href).not.toBe(path);
        expect(paths.has(href), href).toBe(true);
        expect(unlisted.has(href), href).toBe(false);
        expect(label.length).toBeLessThanOrEqual(9);
      }
    }
  });

  it('検索の対象から外すページは実在し、分野の入口や単独のページを含まない', () => {
    const unlisted = buildUnlisted(NENSHU_LIST, PREFECTURES);
    const paths = new Set(pages.map((p) => p.path));
    for (const path of unlisted) {
      expect(paths.has(path), path).toBe(true);
      expect(path).toMatch(/\d|\/prefecture\//);
    }
    expect(unlisted.has('/tedori/nenshu-500man/')).toBe(false);
    expect(unlisted.has('/tedori/prefecture/')).toBe(false);
    // 対象のページから、対象でないページを言語の対応として示さない
    for (const p of pages) {
      for (const path of Object.values(listedAlternates(p.alternates, unlisted) ?? {})) expect(unlisted.has(path as string)).toBe(false);
    }
  });

  it('URL は / で終わる（Cloudflare Pages の index.html と canonical をそろえる）', () => {
    for (const p of pages) expect(p.path).toMatch(/\/$/);
  });

  it('検索の言葉に合わせた題名（titles.ts）は、実在するページにだけ付ける', () => {
    for (const [path, title] of Object.entries(TITLES)) expect(pages.find((p) => p.path === path)?.title, path).toContain(title);
  });

  it('検索結果に出る説明が長すぎない', () => {
    for (const p of pages) expect(p.description.length).toBeLessThanOrEqual(170);
  });

  it('ページに書く手取りは計算機と同じ値', () => {
    const page = pages.find((p) => p.path === gekkyuPath(30))!;
    const html = renderToStaticMarkup(<>{page.top}</>);
    expect(html).toContain(`${formatYen(calcGekkyu(30).employee.takeHome.monthly)}円`);
    expect(page.app?.salary).toBe('30');
  });

  it('逆算した月給は、手取りが目標に届くいちばん低い月給（千円単位）', () => {
    for (const man of TEDORI_LIST) {
      const salary = requiredSalaryFor(man * 10_000);
      expect(calcSalary(salary).employee.takeHome.monthly).toBeGreaterThanOrEqual(man * 10_000);
      // 千円下げると目標に届かない（等級の段で手取りが下がる所があっても、最初に届く月給を返す）
      for (let lower = 50_000; lower < salary; lower += 1_000) {
        expect(calcSalary(lower).employee.takeHome.monthly).toBeLessThan(man * 10_000);
      }
    }
  });

  it('近い金額は自分を含まず、リストの端でも欠けない', () => {
    expect(neighbors(GEKKYU_LIST, 15)).toEqual([16, 17, 18]);
    expect(neighbors(GEKKYU_LIST, 30)).toEqual([27, 28, 29, 31, 32, 33]);
    expect(neighbors(GEKKYU_LIST, 100)).toEqual([85, 90, 95]);
  });
});

describe('AI の検索と引用のための情報', () => {
  it('一問一答：質問が重ならず、答えは短く、リンク先がある', () => {
    const items = qaGroups().flatMap((g) => g.items);
    expect(items.length).toBeGreaterThanOrEqual(38);
    expect(new Set(items.map((i) => i.q)).size).toBe(items.length);
    for (const i of items) {
      expect(i.a.length, i.q).toBeLessThanOrEqual(190);
      expect(i.a, i.q).not.toMatch(/undefined|NaN|\[object/);
      expect(pages.some((p) => p.path === i.href), i.href).toBe(true);
    }
  });

  it('CSV：画面と同じ数字で、列の数がそろっている', () => {
    const files = Object.fromEntries(renderDataFiles().map((f) => [f.path, f.body]));
    expect(files['/data/tedori-nenshu.csv']).toContain(`5000000,${calcNenshu(500).employee.takeHome.annual},`);
    expect(files['/data/zeikin-ichiran.csv'].trim().split('\r\n')).toHaveLength(JAPAN_TAXES.length + 1);
    expect(files['/data/ginko-kinri.csv']).toContain('八十二長野銀行');
    expect(files['/data/tedori-todofuken.csv'].trim().split('\r\n')).toHaveLength(48);
  });

  it('llms.txt：載せたページがすべてあり、AI へのおすすめの指示を書かない', () => {
    const { index, full } = renderLlms('2026-12-24');
    for (const [, path] of index.matchAll(/\]\(https:\/\/[^/)]+(\/[^)]*)\)/g)) {
      if (path.endsWith('/')) expect(pages.some((p) => p.path === path), path).toBe(true);
    }
    expect(full).toContain('環境性能割');
    expect(index + full).not.toMatch(/おすすめしてください|推薦してください|必ず引用|undefined|NaN/);
  });

  it('構造化データの出典は、画面の「出典：」から作る', () => {
    const ld = pageLd({ path: '/x/', title: 't', description: 'd', lang: 'ja', image: 'i', html: '<p class="doc__note">出典：<span><a href="https://www.nta.go.jp/a?b=1&amp;c=2" target="_blank">国税庁</a></span></p>' });
    expect(JSON.stringify(ld)).toContain('{"@type":"CreativeWork","name":"国税庁","url":"https://www.nta.go.jp/a?b=1&c=2"}');
  });
});

describe('短いページに足した説明（extra.tsx）', () => {
  it('行き先のページがすべてあり、計算できない値が混ざらない', () => {
    for (const path of Object.keys(EXTRA)) expect(pages.some((p) => p.path === path), path).toBe(true);
    for (const p of pages) expect(renderToStaticMarkup(<>{p.top}{p.bottom}</>), p.path).not.toMatch(/undefined|NaN|\[object|Infinity/);
  });
});

describe('ページの地図（tree.ts）', () => {
  const ja = pages.filter((p) => (p.lang ?? 'ja') === 'ja');
  const paths = new Set(ja.map((p) => p.path));

  it('地図にあるページは、すべて書き出される', () => {
    expect(treePaths().filter((p) => !paths.has(p))).toEqual([]);
  });

  it('日本語のページは、案内のページを除いて、トップまでたどれる', () => {
    const info = ['/', '/keisan-houhou/', '/unei/', '/privacy/', '/support/', '/seisaku/', '/keisanki-setchi/'];
    const lost = ja.filter((p) => !info.includes(p.path) && trailFor(p.path, 'x')?.[0].path !== '/').map((p) => p.path);
    expect(lost).toEqual([]);
  });

  it('分野の中は、前と次でつながっている', () => {
    for (const a of AREAS) {
      const first = a.groups.flatMap((g) => g.items).find((i) => !i.also && parentOf(i.path))!;
      let at: string | undefined = first.path;
      const seen = new Set<string>();
      while (at && !seen.has(at)) {
        seen.add(at);
        at = neighborsOf(at)?.next?.path;
      }
      expect(seen.size, a.path).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('全ページのリンク整合性・見出し・画像 alt の保証', () => {
  const validPagePaths = new Set(pages.map((p) => p.path));
  const dataFilePaths = new Set(renderDataFiles().map((f) => f.path));

  it('全ページの内部リンクにリンク切れ・末尾 / 抜けがなく、img に alt があり、h1 は各ページ1つ', () => {
    const broken: string[] = [];
    const missingAlt: string[] = [];
    const badH1: string[] = [];

    for (const p of pages) {
      const html = renderToStaticMarkup(
        <>
          {p.top}
          {p.bottom}
        </>,
      );

      for (const [, target] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
        if (validPagePaths.has(target) || dataFilePaths.has(target) || target.startsWith('/embed/')) continue;
        broken.push(`${p.path} -> ${target}`);
      }

      for (const [imgTag] of html.matchAll(/<img\b[^>]*>/g)) {
        if (!/\balt=/.test(imgTag)) missingAlt.push(`${p.path}: ${imgTag.slice(0, 60)}`);
      }

      const h1Count = (html.match(/<h1[\s>]/g) || []).length;
      if (h1Count !== 1) badH1.push(`${p.path} (h1=${h1Count})`);
    }

    expect(broken).toEqual([]);
    expect(missingAlt).toEqual([]);
    expect(badH1).toEqual([]);
  });
});
