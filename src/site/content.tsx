import { PREFECTURES } from '@domain/tax';
import { JAPAN_TAXES } from '@domain/taxes';
import { CONTACT_EMAIL, SITE_NAME } from './config';
import {
  BONUS_AMOUNT_LIST, CALC_PATH, EN_HOME_PATH, EN_SALARY_LIST, FAMILY_NENSHU_LIST,
  FREELANCE_NENSHO_LIST, FUKUGYO_SHOTOKU_LIST, GEKKYU_LIST, JIKYU_LIST, KO_HOME_PATH,
  METHOD_PATH, NENSHU_LIST, POLICY_PATH, PRIVACY_PATH, PT_HOME_PATH, SUPPORT_PATH,
  TEDORI_LIST, VI_HOME_PATH, ZH_HOME_PATH,
} from './pages';
import { areaPages, calcPage, homePage } from './areas';
import { arrangePages } from './split';
import { TITLES } from './titles';
import type { PageSpec, TextSources } from './content/types';
import { defaultInputs, faqLd, appLd, websiteLd, Sources, homeFaqs } from './content/shared';
import { gekkyuPage, nenshuPage, tedoriPage, shinsotsuPage, hubPage, bonusAmountPage, jikyuPage, bonusPage, kabePage, fukugyoPage, prefecturePage, houjinkaPage, homeBudgetPage, familyNenshuPage } from './content/salary';
import { freelanceHubPage, freelanceNenshoPage, futsuchoshuPage, furusatoPage, onestopPage, furusatoNenshuPage } from './content/freelance-furusato';
import { gensenPage, kakuteiHubPage, kakuteiHousingPage, kakuteiFukugyoPage, aoiroPage, kakuteiKojinPage, iryouhiPage, kakuteiPage } from './content/filing';
import { taxesCatalogPage, juminzeiPage, taxDetailPage } from './content/taxes-catalog';
import { change2027Page, shienkinPage, IDECO_JOBS, idecoJobPage, taishokukinPage, toushiPage, housingLoanPage, cryptoTaxPage, idecoPage, tenshokuPage, taxCardPayPage } from './content/taxes-simulators';
import { kinriPage, kinriBankPage, kinriRisokuPage, kinriLoanPage } from './content/kinri';
import { hikakuHubPage, hikakuCardPage, hikakuFpPage, hikakuKaikeiPage, hikakuFurusatoPage, hikakuShokenPage, shindanPage, hikakuTenshokuPage, hikakuHousingPage, hikakuCryptoPage, hikakuFudosanPage } from './content/hikaku';
import { chigaiPages } from './content/freelance-diff';
import { seikatsuhiPages } from './content/seikatsuhi';
import { hatarakuPages } from './content/hataraku';
import { kurashiPages } from './content/kurashi';
import { sumaiPages } from './content/sumai';
import { kaiseiPages } from './content/kaisei-2027';
import { kurumaPages } from './content/kuruma';
import { kurumaHokenPages } from './content/kuruma-hoken';
import { enHomePage, enTaxesPage, enSalaryPage, zhHomePage, koHomePage, zhSalaryPage, koSalaryPage, viHomePage, ptHomePage } from './content/i18n';
import { refundPages } from './content/pension-refund';
import { seisakuPage, embedPage, naviPage, qaPage, textPage } from './content/info';

export type { OgSpec, PageSpec, TextSources } from './content/types';
export { SiteFooter, SiteHeader } from './content/layout';

const withTitles = (pages: PageSpec[]) => pages.map((p) => (TITLES[p.path] ? { ...p, title: `${TITLES[p.path]}｜${SITE_NAME}` } : p));

export const buildPages = (text: TextSources): PageSpec[] => withTitles(arrangePages([
  homePage(websiteLd()),
  calcPage(
    {
      app: defaultInputs(30),
      jsonLd: [appLd(), faqLd(homeFaqs)],
      alternates: { ja: CALC_PATH, en: EN_HOME_PATH, 'zh-Hans': ZH_HOME_PATH, ko: KO_HOME_PATH, vi: VI_HOME_PATH, pt: PT_HOME_PATH },
    },
    homeFaqs,
  ),
  ...areaPages(<Sources keys={['pensionCap', 'shienkin']} />),
  enHomePage(),
  zhHomePage(),
  koHomePage(),
  viHomePage(),
  ptHomePage(),
  enTaxesPage(),
  ...EN_SALARY_LIST.map(enSalaryPage),
  ...EN_SALARY_LIST.map(zhSalaryPage),
  ...EN_SALARY_LIST.map(koSalaryPage),
  taxesCatalogPage(),
  ...JAPAN_TAXES.map(taxDetailPage),
  juminzeiPage(),
  hubPage(),
  ...GEKKYU_LIST.map(gekkyuPage),
  ...NENSHU_LIST.map(nenshuPage),
  ...FAMILY_NENSHU_LIST.map(familyNenshuPage),
  ...TEDORI_LIST.map(tedoriPage),
  ...PREFECTURES.map(prefecturePage),
  shinsotsuPage(),
  bonusPage(),
  ...BONUS_AMOUNT_LIST.map(bonusAmountPage),
  ...JIKYU_LIST.map(jikyuPage),
  kabePage(),
  fukugyoPage(),
  taishokukinPage(),
  toushiPage(),
  housingLoanPage(),
  homeBudgetPage(),
  kinriPage(),
  kinriBankPage(),
  kinriRisokuPage(),
  kinriLoanPage(),
  cryptoTaxPage(),
  iryouhiPage(),
  kakuteiPage(),
  kakuteiHubPage(),
  kakuteiHousingPage(),
  kakuteiKojinPage(),
  ...FUKUGYO_SHOTOKU_LIST.map(kakuteiFukugyoPage),
  ...FREELANCE_NENSHO_LIST.map(aoiroPage),
  idecoPage(),
  ...IDECO_JOBS.map(idecoJobPage),
  tenshokuPage(),
  taxCardPayPage(),
  houjinkaPage(),
  freelanceHubPage(),
  ...FREELANCE_NENSHO_LIST.map(freelanceNenshoPage),
  ...chigaiPages(),
  ...seikatsuhiPages(),
  ...hatarakuPages(),
  ...kurashiPages(),
  ...refundPages(),
  ...sumaiPages(),
  ...kaiseiPages(),
  ...kurumaPages(),
  ...kurumaHokenPages(),
  futsuchoshuPage(),
  furusatoPage(),
  onestopPage(),
  change2027Page(),
  shienkinPage(),
  seisakuPage(),
  embedPage(),
  gensenPage(),
  ...NENSHU_LIST.map(furusatoNenshuPage),
  hikakuHubPage(),
  hikakuKaikeiPage(),
  hikakuFurusatoPage(),
  hikakuShokenPage(),
  hikakuCardPage(),
  hikakuFpPage(),
  hikakuTenshokuPage(),
  hikakuHousingPage(),
  hikakuCryptoPage(),
  hikakuFudosanPage(),
  shindanPage(),
  naviPage(),
  qaPage(),
  textPage(
    METHOD_PATH,
    '計算の方法と出典',
    '計算の方法と出典',
    `${SITE_NAME}が手取りを計算する方法。所得税・住民税・社会保険料の料率、標準報酬月額、端数処理、前提と出典（財務省・国税庁・協会けんぽ・厚生労働省・日本年金機構）。`,
    text.method,
  ),
  textPage(POLICY_PATH, '運営と編集の方針', '運営と編集の方針', `${SITE_NAME}の数字の確かめ方、更新と訂正、広告の表示、引用のしかた。主な表のCSVファイルもここから保存できます。`, text.policy),
  textPage(PRIVACY_PATH, 'プライバシー', 'プライバシーについて', `${SITE_NAME}（Web・iPhone アプリ）が扱う情報について。入れた金額は端末の外に送りません。`, text.privacy),
  textPage(
    SUPPORT_PATH,
    'サポート',
    'サポート・お問い合わせ',
    `${SITE_NAME}（Web・iPhone アプリ）の使い方、よくある質問、お問い合わせ先。`,
    text.support.replace(
      /<p>\{\{CONTACT\}\}<\/p>/,
      CONTACT_EMAIL
        ? `<p>お問い合わせは <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> までお送りください。</p>`
        : '<p>お問い合わせ先は準備中です。</p>',
    ),
  ),
]));
