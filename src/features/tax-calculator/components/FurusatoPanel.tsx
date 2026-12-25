import { memo, useId } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { ArrowRight, Gift } from 'lucide-react';
import { formatYen as yen } from '@utils';
import { useFurusato2026Closed } from '../../../utils/season';
import { PrAnchor } from '../../../site/PrAnchor';
import { RakutenShelf } from '../../../site/RakutenShelf';
import type { ExtraInputs } from '../inputs';

type Family = Pick<ExtraInputs, 'spouse' | 'spouseIncome' | 'depGeneral' | 'depSpecific' | 'depElderlyLiving' | 'depElderly'>;

const NONE: Family = { spouse: false, spouseIncome: '', depGeneral: '0', depSpecific: '0', depElderlyLiving: '0', depElderly: '0' };

const FAMILIES: { id: string; label: string; value: Family }[] = [
  { id: 'single', label: '独身・共働き', value: NONE },
  { id: 'couple', label: '配偶者を扶養', value: { ...NONE, spouse: true } },
  { id: 'high', label: '配偶者＋高校生1人', value: { ...NONE, spouse: true, depGeneral: '1' } },
  { id: 'univ', label: '配偶者＋大学生1人', value: { ...NONE, spouse: true, depSpecific: '1' } },
];

const same = (x: ExtraInputs, f: Family) => (Object.keys(f) as (keyof Family)[]).every((k) => x[k] === f[k]);

interface FurusatoPanelProps {
  limit: number;
  extra: ExtraInputs;
  onExtra: (next: ExtraInputs) => void;
}

/** ふるさと納税のページの主役。上限額・残り・家族の切り替え・寄附先への案内を 1か所にまとめる */
export const FurusatoPanel = memo(({ limit, extra, onExtra }: FurusatoPanelProps) => {
  const givenId = useId();
  const closed = useFurusato2026Closed();
  const given = Number(extra.furusato) || 0;
  const left = limit - given;
  const safe = Math.floor((limit * 0.9) / 1000) * 1000;
  const selected = FAMILIES.find((f) => same(extra, f.value))?.id;

  return (
    <section className="slip furusato" id="furusato-limit" aria-labelledby="furusato-title">
      <header className="slip__head">
        <h2 className="slip__title" id="furusato-title">
          <Gift size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>寄附できる上限の目安</span>
        </h2>
      </header>
      <div className="net">
        <div>
          <p className="net__label">{given > 0 ? '今年あと寄附できる額' : '自己負担2,000円で寄附できる額'}</p>
          <p className="net__amount" aria-live="polite">
            {yen(Math.max(0, left))}
            <span className="net__yen">円</span>
          </p>
          <p className="net__sub">
            {limit <= 0
              ? 'この条件では、税金から引ける額がありません。'
              : left < 0
                ? `上限の目安${yen(limit)}円を${yen(-left)}円超えています。超えた分は自己負担になります。`
                : given > 0
                  ? `上限の目安は${yen(limit)}円で、${yen(given)}円を寄附済みです。`
                  : `年収が下がるときに備えるなら、${yen(safe)}円まで（上限の9割）にすると安心です。`}
          </p>
        </div>
      </div>
      <div className="furusato__body">
        <ToggleButtonGroup
          className="furusato__family"
          selectionMode="single"
          selectedKeys={new Set(selected ? [selected] : [])}
          onSelectionChange={(keys) => {
            const next = FAMILIES.find((f) => f.id === [...keys][0]);
            if (next) onExtra({ ...extra, ...next.value });
          }}
          aria-label="家族の状況"
        >
          {FAMILIES.map((f) => (
            <ToggleButton key={f.id} id={f.id} className="preset">
              {f.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <p className="field__hint">中学生以下の子どもは、人数が増えても上限はほとんど変わりません。</p>

        <div className="furusato__given">
          <label htmlFor={givenId}>今年すでに寄附した額</label>
          <span className="amount amount--small">
            <input
              id={givenId}
              className="amount__input"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              value={extra.furusato}
              onChange={(e) => {
                const v = e.target.value.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
                if (/^\d{0,8}$/.test(v)) onExtra({ ...extra, furusato: v });
              }}
            />
            <span className="amount__unit">円</span>
          </span>
        </div>

        {left >= 2_000 && (
          <div className="furusato__go">
            <p>
              <span className="affiliate__pr">PR</span> {closed
                ? 'いま寄附すると2027年分になり、上限は2027年の年収で決まります。この額は2026年の税制での目安です。'
                : '2026年分の対象は、12月31日（木）までに支払いを終えた寄附です。'}
              返礼品の価値は寄附額の3割までなので、上限まで寄附すると
              {yen(Math.floor((left * 0.3) / 100) * 100)}円分ほどが目安です。
            </p>
            <PrAnchor offer="rakutenFurusato" placement="furusato-result" cta="楽天ふるさと納税で返礼品を探す" />
            <RakutenShelf left={left} />
            <a href="/hikaku/furusato/" className="panel__link">
              <span>4サイトの違いと年内の締め切りを見る</span>
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
});
FurusatoPanel.displayName = 'FurusatoPanel';
