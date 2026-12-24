import { useMemo, useState } from 'react';
import { Car, FileSignature, Home } from 'lucide-react';
import { Choice, Toggle } from '@/components/FormPrimitives';
import { calculateCarTax, calculatePropertyTax, calculateStampDuty, ENGINE_BAND_LABELS } from '@domain/taxes';
import type { CarTaxCondition, EngineBand, StampDocType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { ToolAmountField, ToolResultSlip } from './ToolFields';

/* ───────── 4. 印紙税 ───────── */

const STAMP_DOC_OPTIONS: [StampDocType, string][] = [
  ['receipt', '領収書（第17号文書）'],
  ['real-estate', '不動産売買契約書（第1号・軽減）'],
  ['contract', '建設工事請負契約書（第2号・軽減）'],
  ['loan', '金銭消費貸借契約書（第1号・本則）'],
];

export const StampTool = () => {
  const [amount, setAmount] = useState('100000');
  const [docType, setDocType] = useState<StampDocType>('receipt');
  const [isElectronic, setIsElectronic] = useState(false);

  const res = useMemo(
    () => calculateStampDuty(Number(amount) || 0, docType, isElectronic),
    [amount, docType, isElectronic],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="印紙税の条件">
        <Choice
          label="文書の種類"
          value={docType}
          options={STAMP_DOC_OPTIONS}
          onValue={setDocType}
          small={false}
        />

        <ToolAmountField
          label="記載金額"
          value={amount}
          onValue={setAmount}
          unit="円"
          large
          presetsLabel="金額の候補"
          presets={[30000, 100000, 1000000, 5000000, 30000000].map((v) => [
            String(v),
            v >= 10000 ? `${v / 10000}万` : v.toLocaleString('ja-JP'),
          ])}
        />

        <Toggle
          title="電子契約・PDF発行"
          note="紙の原本を作らない場合"
          checked={isElectronic}
          onValue={setIsElectronic}
        />
      </section>

      <ToolResultSlip
        ariaLabel="印紙税の計算結果"
        icon={<FileSignature size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="必要な収入印紙額"
        netLabel={res.isExempt ? '非課税' : '印紙税額'}
        amount={yen(res.stampTax)}
        sub={<p className="net__sub">{res.note}</p>}
      />
    </div>
  );
};

/* ───────── 5. 自動車税（種別割） ───────── */

const CAR_CONDITIONS: [CarTaxCondition, string][] = [
  ['new-era', '2019年10月以降に初回登録'],
  ['old-era', '2019年9月以前に初回登録'],
  ['over-13y', '初回登録から13年超（重課）'],
  ['ev-green', 'EV等（グリーン化特例・翌年度）'],
];

export const CarTaxTool = () => {
  const [band, setBand] = useState<EngineBand>('1500');
  const [condition, setCondition] = useState<CarTaxCondition>('new-era');

  const res = useMemo(() => calculateCarTax(band, condition), [band, condition]);

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="自動車税の条件">
        <Choice
          label="総排気量（自家用乗用車）"
          value={band}
          options={(Object.keys(ENGINE_BAND_LABELS) as EngineBand[]).map((k) => [k, ENGINE_BAND_LABELS[k]] as const)}
          onValue={setBand}
          isDisabled={condition === 'ev-green'}
          small={false}
        />

        <Choice
          label="登録時期・特例"
          value={condition}
          options={CAR_CONDITIONS}
          onValue={setCondition}
          small={false}
        />
      </section>

      <ToolResultSlip
        ariaLabel="自動車税の計算結果"
        icon={<Car size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="自動車税の年額"
        netLabel="年額（毎年4月1日時点）"
        amount={yen(res.annualTax)}
        rate={
          <>
            月あたり目安 <span className="num">{yen(res.monthlyEquivalent)}円</span>
          </>
        }
        sub={<p className="net__sub">{res.note}</p>}
      />
    </div>
  );
};

/* ───────── 6. 固定資産税・都市計画税 ───────── */

export const PropertyTaxTool = () => {
  const [landMan, setLandMan] = useState('1500');
  const [bldgMan, setBldgMan] = useState('1200');
  const [isResidentialLand, setIsResidentialLand] = useState(true);
  const [isNewBuilding, setIsNewBuilding] = useState(false);
  const [inUrbanizationArea, setInUrbanizationArea] = useState(true);

  const res = useMemo(
    () =>
      calculatePropertyTax({
        landValue: (Number(landMan) || 0) * 10_000,
        buildingValue: (Number(bldgMan) || 0) * 10_000,
        isResidentialLand,
        isNewBuilding,
        inUrbanizationArea,
      }),
    [landMan, bldgMan, isResidentialLand, isNewBuilding, inUrbanizationArea],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="固定資産税の条件">
        <ToolAmountField label="土地の固定資産税評価額" value={landMan} onValue={setLandMan} unit="万円" />
        <ToolAmountField
          label="家屋（建物）の固定資産税評価額"
          value={bldgMan}
          onValue={setBldgMan}
          unit="万円"
          hint="評価額は購入価格のおおむね5〜7割が目安です。"
        />

        <Toggle
          title="小規模住宅用地（200㎡以下）"
          note="土地の評価額を1/6（都市計画税は1/3）に軽減"
          checked={isResidentialLand}
          onValue={setIsResidentialLand}
        />

        <Toggle
          title="新築住宅の軽減措置"
          note="建物の固定資産税を1/2に軽減（3〜5年間）"
          checked={isNewBuilding}
          onValue={setIsNewBuilding}
        />

        <Toggle
          title="市街化区域（都市計画税あり）"
          note="上限税率 0.3% で試算"
          checked={inUrbanizationArea}
          onValue={setInUrbanizationArea}
        />
      </section>

      <ToolResultSlip
        ariaLabel="固定資産税の計算結果"
        icon={<Home size={18} strokeWidth={1.75} aria-hidden="true" />}
        title="固定資産税・都市計画税の年額"
        netLabel="年間合計目安"
        amount={yen(res.totalAnnualTax)}
        rate={
          <>
            年4回分納の1回あたり目安 <span className="num">{yen(res.quarterlyInstallment)}円</span>
          </>
        }
        rows={[
          { label: '固定資産税（土地・1.4%）', value: `${yen(res.landFixedTax)}円` },
          { label: '固定資産税（家屋・1.4%）', value: `${yen(res.buildingFixedTax)}円` },
          { label: '都市計画税（0.3%）', value: `${yen(res.cityPlanningTax)}円` },
          { label: '年間合計（税目ごとに百円未満切り捨て）', value: `${yen(res.totalAnnualTax)}円`, total: true },
        ]}
      />
    </div>
  );
};
