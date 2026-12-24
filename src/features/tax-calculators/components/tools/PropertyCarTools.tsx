import { useId, useMemo, useState } from 'react';
import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue, Switch, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Car, Check, ChevronDown, FileSignature, Home } from 'lucide-react';
import { calculateCarTax, calculatePropertyTax, calculateStampDuty, ENGINE_BAND_LABELS } from '@domain/taxes';
import type { CarTaxCondition, EngineBand, StampDocType } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { toDigits } from './inputUtils';

/* ───────── 4. 印紙税 ───────── */

const STAMP_DOC_OPTIONS: [StampDocType, string][] = [
  ['receipt', '領収書（第17号文書）'],
  ['real-estate', '不動産売買契約書（第1号・軽減）'],
  ['contract', '建設工事請負契約書（第2号・軽減）'],
  ['loan', '金銭消費貸借契約書（第1号・本則）'],
];

export const StampTool = () => {
  const id = useId();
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
        <Select
          className="field ra-select"
          selectedKey={docType}
          onSelectionChange={(key) => {
            if (key !== null) setDocType(String(key) as StampDocType);
          }}
        >
          <Label className="field__label">文書の種類</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {STAMP_DOC_OPTIONS.map(([v, label]) => (
                <ListBoxItem key={v} id={v} textValue={label} className="ra-option">
                  {({ isSelected }) => (
                    <>
                      <span>{label}</span>
                      {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>

        <div className="field">
          <label className="field__label" htmlFor={id}>
            記載金額
          </label>
          <div className="amount amount--large">
            <input
              id={id}
              className="amount__input"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setAmount(v);
              }}
            />
            <span className="amount__unit">円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([amount])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setAmount(String(next));
            }}
            aria-label="金額の候補"
          >
            {[30000, 100000, 1000000, 5000000, 30000000].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v >= 10000 ? `${v / 10000}万` : `${v.toLocaleString('ja-JP')}`}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        <Switch className="option ra-switch" isSelected={isElectronic} onChange={setIsElectronic}>
          <span className="option__title">電子契約・PDF発行</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">紙の原本を作らない場合</span>
        </Switch>
      </section>

      <article className="slip" aria-label="印紙税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <FileSignature size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>必要な収入印紙額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">{res.isExempt ? '非課税' : '印紙税額'}</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.stampTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__sub">{res.note}</p>
          </div>
        </div>
      </article>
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
        <Select
          className="field ra-select"
          selectedKey={band}
          onSelectionChange={(key) => {
            if (key !== null) setBand(String(key) as EngineBand);
          }}
          isDisabled={condition === 'ev-green'}
        >
          <Label className="field__label">総排気量（自家用乗用車）</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {(Object.keys(ENGINE_BAND_LABELS) as EngineBand[]).map((k) => (
                <ListBoxItem key={k} id={k} textValue={ENGINE_BAND_LABELS[k]} className="ra-option">
                  {({ isSelected }) => (
                    <>
                      <span>{ENGINE_BAND_LABELS[k]}</span>
                      {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>

        <Select
          className="field ra-select"
          selectedKey={condition}
          onSelectionChange={(key) => {
            if (key !== null) setCondition(String(key) as CarTaxCondition);
          }}
        >
          <Label className="field__label">登録時期・特例</Label>
          <Button className="ra-select__trigger">
            <SelectValue className="ra-select__value" />
            <ChevronDown size={16} strokeWidth={1.75} className="ra-select__chevron" aria-hidden="true" />
          </Button>
          <Popover className="ra-popover" offset={4}>
            <ListBox className="ra-listbox">
              {CAR_CONDITIONS.map(([v, label]) => (
                <ListBoxItem key={v} id={v} textValue={label} className="ra-option">
                  {({ isSelected }) => (
                    <>
                      <span>{label}</span>
                      {isSelected && <Check size={14} strokeWidth={2.25} className="ra-option__check" aria-hidden="true" />}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>
      </section>

      <article className="slip" aria-label="自動車税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Car size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>自動車税の年額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">年額（毎年4月1日時点）</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.annualTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              月あたり目安 <span className="num">{yen(res.monthlyEquivalent)}円</span>
            </p>
            <p className="net__sub">{res.note}</p>
          </div>
        </div>
      </article>
    </div>
  );
};

/* ───────── 6. 固定資産税・都市計画税 ───────── */

export const PropertyTaxTool = () => {
  const landId = useId();
  const bldgId = useId();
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
        <div className="field">
          <label className="field__label" htmlFor={landId}>
            土地の固定資産税評価額
          </label>
          <div className="amount">
            <input
              id={landId}
              className="amount__input"
              inputMode="numeric"
              value={landMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setLandMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
        </div>

        <div className="field">
          <label className="field__label" htmlFor={bldgId}>
            家屋（建物）の固定資産税評価額
          </label>
          <div className="amount">
            <input
              id={bldgId}
              className="amount__input"
              inputMode="numeric"
              value={bldgMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setBldgMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <p className="field__hint">評価額は購入価格のおおむね5〜7割が目安です。</p>
        </div>

        <Switch className="option ra-switch" isSelected={isResidentialLand} onChange={setIsResidentialLand}>
          <span className="option__title">小規模住宅用地（200㎡以下）</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">土地の評価額を1/6（都市計画税は1/3）に軽減</span>
        </Switch>

        <Switch className="option ra-switch" isSelected={isNewBuilding} onChange={setIsNewBuilding}>
          <span className="option__title">新築住宅の軽減措置</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">建物の固定資産税を1/2に軽減（3〜5年間）</span>
        </Switch>

        <Switch className="option ra-switch" isSelected={inUrbanizationArea} onChange={setInUrbanizationArea}>
          <span className="option__title">市街化区域（都市計画税あり）</span>
          <span className="ra-switch__track" aria-hidden="true">
            <span className="ra-switch__thumb" />
          </span>
          <span className="option__note">上限税率 0.3% で試算</span>
        </Switch>
      </section>

      <article className="slip" aria-label="固定資産税の計算結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <Home size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>固定資産税・都市計画税の年額</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">年間合計目安</p>
            <p className="net__amount" aria-live="polite">
              {yen(res.totalAnnualTax)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              年4回分納の1回あたり目安 <span className="num">{yen(res.quarterlyInstallment)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row">
            <dt>固定資産税（土地・1.4%）</dt>
            <dd className="num">{yen(res.landFixedTax)}円</dd>
          </div>
          <div className="row">
            <dt>固定資産税（家屋・1.4%）</dt>
            <dd className="num">{yen(res.buildingFixedTax)}円</dd>
          </div>
          <div className="row">
            <dt>都市計画税（0.3%）</dt>
            <dd className="num">{yen(res.cityPlanningTax)}円</dd>
          </div>
          <div className="row row--total">
            <dt>年間合計</dt>
            <dd className="num">{yen(res.totalAnnualTax)}円</dd>
          </div>
        </dl>
      </article>
    </div>
  );
};
