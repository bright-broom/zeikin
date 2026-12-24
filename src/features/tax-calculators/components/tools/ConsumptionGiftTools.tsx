import { useMemo, useState } from 'react';
import { Gift, Scale, ShoppingBag } from 'lucide-react';
import { Choice, Toggle } from '@/components/FormPrimitives';
import { calculateConsumptionTax, calculateGiftTax, calculateInheritanceTax } from '@domain/taxes';
import type { ConsumptionMode, ConsumptionRate, GiftTaxType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip, ToolSegment } from './ToolFields';

/* ───────── 1. 消費税 ───────── */

export const ConsumptionTool = () => {
  const [amount, setAmount] = useState('10000');
  const [rate, setRate] = useState<ConsumptionRate>(0.1);
  const [mode, setMode] = useState<ConsumptionMode>('exclusive');

  const res = useMemo(() => calculateConsumptionTax(Number(amount) || 0, rate, mode), [amount, rate, mode]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="消費税の条件">
        <ToolSegment
          label="入力方式"
          value={mode}
          onValue={setMode}
          options={[
            ['exclusive', '税抜から計算'],
            ['inclusive', '税込から逆算'],
          ]}
        />

        <ToolSegment
          label="税率"
          variant="presets"
          value={String(rate)}
          onValue={(v) => setRate(Number(v) as ConsumptionRate)}
          options={[
            ['0.1', '標準 10%'],
            ['0.08', '軽減 8%'],
            ['0.01', '食料品 1%'],
          ]}
          hint="食料品の1%は2027年4月1日から2029年3月31日まで。それまでは8%です。外食とお酒は10%のままです。"
        />

        <ToolAmountField
          label={mode === 'exclusive' ? '税抜金額' : '税込金額'}
          value={amount}
          onValue={setAmount}
          unit="円"
          large
          presetsLabel="金額の候補"
          presets={[1000, 5000, 10000, 50000, 100000, 500000].map((v) => [
            String(v),
            v >= 10000 ? `${v / 10000}万` : v.toLocaleString('ja-JP'),
          ])}
        />
      </section>

      <ToolResultSlip
        ariaLabel="消費税の計算結果"
        icon={<ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="消費税の計算結果"
        netLabel={mode === 'exclusive' ? '税込金額' : '税抜金額'}
        amount={yen(mode === 'exclusive' ? res.taxIncluded : res.taxExcluded)}
        rate={
          <>
            消費税額 <span className="num">{yen(res.taxAmount)}円</span>（{Math.round(rate * 100)}%）
          </>
        }
        rows={[
          { label: '本体価格（税抜）', value: `${yen(res.taxExcluded)}円` },
          { label: `消費税額（国税 ${rate === 0.1 ? '7.8%' : rate === 0.08 ? '6.24%' : '0.78%'}）`, value: `${yen(res.nationalTax)}円` },
          { label: `地方消費税額（地方 ${rate === 0.1 ? '2.2%' : rate === 0.08 ? '1.76%' : '0.22%'}）`, value: `${yen(res.localTax)}円` },
          { label: '税込合計', value: `${yen(res.taxIncluded)}円`, total: true },
          { label: '2割特例で納める額（2026年分まで）', value: `${yen(res.invoiceSpecialPay)}円` },
          { label: '3割特例で納める額（個人の2027・2028年分）', value: `${yen(res.invoiceSpecialPay30)}円` },
        ]}
      />
    </div>
  );
};

/* ───────── 2. 贈与税 ───────── */

export const GiftTool = () => {
  const [amountMan, setAmountMan] = useState('300');
  const [type, setType] = useState<GiftTaxType>('special');

  const res = useMemo(() => calculateGiftTax((Number(amountMan) || 0) * 10_000, type), [amountMan, type]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="贈与税の条件">
        <ToolSegment
          label="贈与の区分"
          value={type}
          onValue={setType}
          options={[
            ['special', '特例（親・祖父母→18歳以上）'],
            ['general', '一般（それ以外）'],
          ]}
        />

        <ToolAmountField
          label="年間にもらう贈与額"
          value={amountMan}
          onValue={setAmountMan}
          unit="万円"
          large
          hint="暦年課税では年110万円まで非課税です。"
          presetsLabel="贈与額の候補"
          presets={[110, 200, 300, 500, 1000, 2000].map((v) => [String(v), `${v}万`])}
        />
      </section>

      <ToolResultSlip
        ariaLabel="贈与税の計算結果"
        icon={<Gift size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="贈与税の試算（暦年課税）"
        netLabel="贈与税額"
        amount={yen(res.taxAmount)}
        rate={
          <>
            実効税率 <span className="num">{res.effectiveRate.toFixed(1)}%</span>（税引後{' '}
            <span className="num">{yen(res.netReceived)}円</span>）
          </>
        }
        rows={[
          { label: '贈与額', value: `${yen(res.giftAmount)}円` },
          { label: '基礎控除', value: `−${yen(res.basicDeduction)}円` },
          { label: '課税価格', value: `${yen(res.taxableAmount)}円` },
          { label: '適用税率 / 速算控除額', value: `${Math.round(res.rate * 100)}% / ${yen(res.deduction)}円` },
          { label: '手元に残る額', value: `${yen(res.netReceived)}円`, total: true },
        ]}
      />
    </div>
  );
};

/* ───────── 3. 相続税 ───────── */

export const InheritanceTool = () => {
  const [estateMan, setEstateMan] = useState('8000');
  const [hasSpouse, setHasSpouse] = useState(true);
  const [children, setChildren] = useState('2');

  const res = useMemo(
    () => calculateInheritanceTax((Number(estateMan) || 0) * 10_000, hasSpouse, Number(children) || 0),
    [estateMan, hasSpouse, children],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="相続税の条件">
        <ToolAmountField
          label="正味の遺産総額"
          value={estateMan}
          onValue={setEstateMan}
          unit="万円"
          large
          presetsLabel="遺産総額の候補"
          presets={[4000, 5000, 8000, 10000, 15000, 30000].map((v) => [
            String(v),
            v >= 10000 ? `${v / 10000}億` : `${v}万`,
          ])}
        />

        <Toggle
          title="配偶者がいる"
          note="法定相続分どおりの配偶者軽減を反映"
          checked={hasSpouse}
          onValue={setHasSpouse}
        />

        <Choice
          label="子どもの人数"
          value={children}
          options={['0', '1', '2', '3', '4', '5'].map((c) => [c, `${c}人`] as const)}
          onValue={setChildren}
          small={false}
        />
      </section>

      <ToolResultSlip
        ariaLabel="相続税の計算結果"
        icon={<Scale size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="相続税の試算（法定相続分）"
        netLabel="納税額の目安（配偶者軽減後）"
        amount={yen(res.estimatedTotalTax)}
        rate={
          <>
            基礎控除 <span className="num">{yen(res.basicDeduction)}円</span>（法定相続人 {res.heirCount}人）
          </>
        }
        rows={[
          { label: '遺産総額', value: `${yen(res.estateAmount)}円` },
          { label: `基礎控除（3,000万円＋600万円×${res.heirCount}人）`, value: `−${yen(res.basicDeduction)}円` },
          { label: '課税遺産総額', value: `${yen(res.taxableEstate)}円` },
          { label: '相続税の総額（軽減前）', value: `${yen(res.totalTaxBeforeSpouseRelief)}円` },
          ...(hasSpouse ? [{ label: '配偶者の税額軽減', value: `−${yen(res.spouseTaxRelief)}円` }] : []),
          { label: '納付見込額', value: `${yen(res.estimatedTotalTax)}円`, total: true },
        ]}
      />
    </div>
  );
};
