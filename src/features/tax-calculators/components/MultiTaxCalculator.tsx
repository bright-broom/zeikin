import type { BenefitToolId, TaxToolId } from '@domain/taxes';
import { pickOffer } from '../../../site/affiliates';
import { PrAnchor } from '../../../site/PrAnchor';
import type { AffKey } from '../../../site/affiliates';
import { ConsumptionTool, GiftTool, InheritanceTool } from './tools/ConsumptionGiftTools';
import { CarTaxTool, PropertyTaxTool, StampTool } from './tools/PropertyCarTools';
import { HomeBudgetTool, HousingLoanTool, RealEstateAcqTool, RegistrationTaxTool } from './tools/RealEstateTools';
import { CryptoTaxTool, DepositInterestTool, IdecoTool, InvestmentTool, RetirementTool } from './tools/AssetInvestTools';
import { CardPayTool, MedicalTool, SlipTool, TaxFilingCheckerTool, TenshokuTool } from './tools/FilingWorkTools';
import { Change2027Tool, ShienkinTool } from './tools/PolicyTools';
import { HealthCostTool, InvoiceTool, KokuhoTool, PensionTool, WorkingPensionTool } from './tools/HouseholdTools';
import { PayslipTool } from './tools/PayslipTool';
import { SalaryRankTool } from './tools/SalaryRankTool';
import { ChildcareTool, MaternityTool, OvertimeTool, SicknessTool, UnemploymentTool } from './tools/BenefitTools';

const TOOL_PR: Partial<Record<TaxToolId, { tag: string; text: string; cta: string; offer: AffKey }>> & Record<Exclude<TaxToolId, BenefitToolId>, object> = {
  invoice: { tag: '消費税の申告', text: '2割特例・3割特例・簡易課税の申告書を作れるクラウド会計', cta: 'freee会計を見る', offer: 'freee' },
  shohizei: { tag: 'インボイス・確定申告', text: '消費税申告・2割特例を自動計算するクラウド会計', cta: 'freee会計を見る', offer: 'freee' },
  zoyozei: { tag: '贈与・節税相談', text: '生前贈与の非課税設計を相続専門の税理士に無料相談', cta: '税理士に相談', offer: 'inheritance' },
  sozokuzei: { tag: '相続税対策', text: '土地評価・小規模宅地特例で相続税を下げる専門家比較', cta: '相続税理士を比較', offer: 'inheritance' },
  inshizei: { tag: '電子契約で非課税', text: 'クラウド会計・電子契約で印紙代と経理の手間を削減', cta: 'freeeを見る', offer: 'freee' },
  'jidoshazei-shubetsuwari': { tag: '自動車保険の見直し', text: '同じ条件で、複数の自動車保険を比べる', cta: '保険料を比較', offer: 'carInsurance' },
  koteishisanzei: { tag: '不動産の相場確認', text: '所有する土地・マンションの売却・活用相場を一括査定', cta: '無料で一括査定', offer: 'realEstate' },
  'housing-loan': { tag: '住宅ローンの比較', text: 'これから借りる人が、銀行ごとの金利を無料で比べる', cta: '金利を比較する', offer: 'housingLoan' },
  'home-budget': { tag: '住宅ローンの比較', text: 'これから借りる人が、銀行ごとの金利を無料で比べる', cta: '金利を比較する', offer: 'housingLoan' },
  'deposit-interest': { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
  'fudosan-shutokuzei': { tag: '住宅ローン・不動産', text: '銀行ごとの住宅ローンの金利を無料で比べる', cta: 'ローン金利を比較', offer: 'housingLoan' },
  'toroku-menkyozei': { tag: '住宅ローン・不動産', text: '銀行ごとの住宅ローンの金利を無料で比べる', cta: 'ローン金利を比較', offer: 'housingLoan' },
  taishokukin: { tag: '退職金の資産運用', text: '退職金の一部を新NISAで運用する（元本割れの可能性があります）', cta: 'SBI証券を見る', offer: 'sbiSec' },
  toushi: { tag: '新NISA口座', text: '運用益が非課税になる新NISA口座（元本割れの可能性があります）', cta: 'SBI証券を見る', offer: 'sbiSec' },
  crypto: { tag: '損益計算を自動化', text: '取引所・DeFi履歴から確定申告用の損益を自動算出', cta: 'クリプタクトを見る', offer: 'cryptoTax' },
  medical: { tag: '確定申告を簡単に', text: 'スマホから医療費控除・e-Taxを簡単に作成できるクラウド会計', cta: 'freee会計を見る', offer: 'freee' },
  'filing-check': { tag: '確定申告・青色65万', text: '質問に答えるだけで確定申告書を自動作成・e-Tax提出', cta: 'freee会計を無料で試す', offer: 'freee' },
  ideco: { tag: 'iDeCo口座', text: '商品の数と手数料で比べて選ぶ（60歳まで原則引き出せず、元本割れの可能性もあります）', cta: '松井証券 iDeCoを見る', offer: 'matsuiIdeco' },
  tenshoku: { tag: '年収の相場', text: 'いまの経験でどのくらいの年収が提示されるかを、無料の登録で確かめる', cta: 'ビズリーチを見る', offer: 'bizreach' },
  'card-pay': { tag: 'ビジネスカード', text: '事業の支払いを私用と分け、明細を会計ソフトに取り込みやすくする', cta: 'カード詳細を見る', offer: 'bizCard' },
  'change-2027': { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
  shienkin: { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
  gensen: { tag: 'ふるさと納税', text: '上限の目安までなら、自己負担2,000円で返礼品を受け取れる', cta: '楽天ふるさと納税を見る', offer: 'rakutenFurusato' },
};

/** plain は、契約先のサイトに置くとき。ほかの計算機への案内と PR を出さない */
export const MultiTaxCalculator = ({ tool, plain = false }: { tool: TaxToolId; plain?: boolean }) => {
  const own = TOOL_PR[tool];
  const pr = own && { ...own, ...pickOffer(own.offer, own.cta) };
  return (
    <div className="tax-tool">
      {tool === 'shohizei' && <ConsumptionTool />}
      {tool === 'zoyozei' && <GiftTool />}
      {tool === 'sozokuzei' && <InheritanceTool />}
      {tool === 'inshizei' && <StampTool />}
      {tool === 'jidoshazei-shubetsuwari' && <CarTaxTool />}
      {tool === 'koteishisanzei' && <PropertyTaxTool />}
      {tool === 'housing-loan' && <HousingLoanTool />}
      {tool === 'home-budget' && <HomeBudgetTool />}
      {tool === 'deposit-interest' && <DepositInterestTool />}
      {tool === 'fudosan-shutokuzei' && <RealEstateAcqTool />}
      {tool === 'toroku-menkyozei' && <RegistrationTaxTool />}
      {tool === 'taishokukin' && <RetirementTool />}
      {tool === 'toushi' && <InvestmentTool />}
      {tool === 'crypto' && <CryptoTaxTool />}
      {tool === 'medical' && <MedicalTool />}
      {tool === 'filing-check' && <TaxFilingCheckerTool />}
      {tool === 'ideco' && <IdecoTool />}
      {tool === 'tenshoku' && <TenshokuTool />}
      {tool === 'card-pay' && <CardPayTool />}
      {tool === 'gensen' && <SlipTool />}
      {tool === 'change-2027' && <Change2027Tool />}
      {tool === 'shienkin' && <ShienkinTool />}
      {tool === 'shitsugyo' && <UnemploymentTool />}
      {tool === 'ikukyu' && <ChildcareTool />}
      {tool === 'shobyo' && <SicknessTool />}
      {tool === 'shussan' && <MaternityTool />}
      {tool === 'zangyo' && <OvertimeTool />}
      {tool === 'kogaku' && <HealthCostTool />}
      {tool === 'kokuho' && <KokuhoTool />}
      {tool === 'nenkin' && <PensionTool />}
      {tool === 'zaishoku' && <WorkingPensionTool />}
      {tool === 'meisai' && <PayslipTool />}
      {tool === 'nenshu-rank' && <SalaryRankTool />}
      {tool === 'invoice' && <InvoiceTool />}
      {!plain && pr && (
        <aside className="tool-pr" aria-label="関連サービス（PR）">
          <div className="tool-pr__body">
            <span className="affiliate__pr">PR</span>
            <span className="affiliate__tag">{pr.tag}</span>
            <span className="tool-pr__text">{pr.text}</span>
          </div>
          <PrAnchor offer={pr.offer} placement="tool" cta={pr.cta} />
        </aside>
      )}
    </div>
  );
};
