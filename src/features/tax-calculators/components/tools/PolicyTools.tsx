import { useId, useMemo, useState } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { HandCoins, TrendingUp } from 'lucide-react';
import { calculateChange2027, calculateShienkin, shienkinLimit } from '@domain/taxes';
import { formatYen as yen } from '@utils';
import { toDigits } from './inputUtils';

/* ───────── 19. 2027年の手取りと食費の変化 ───────── */

const signed = (n: number) => (n > 0 ? `+${yen(n)}` : yen(n));

export const Change2027Tool = () => {
  const salaryId = useId();
  const foodId = useId();
  const [salaryMan, setSalaryMan] = useState('30');
  const [food, setFood] = useState('50000');
  const [family, setFamily] = useState('0');

  const res = useMemo(
    () =>
      calculateChange2027({
        monthlySalary: (Number(salaryMan) || 0) * 10_000,
        spouse: family !== '0',
        dependents: family === '2' ? 1 : family === '3' ? 2 : 0,
        food: Number(food) || 0,
      }),
    [salaryMan, food, family],
  );

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="2027年の変化の条件">
        <div className="field">
          <label className="field__label" htmlFor={salaryId}>
            月給（額面）
          </label>
          <div className="amount amount--large">
            <input
              id={salaryId}
              className="amount__input"
              inputMode="numeric"
              value={salaryMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setSalaryMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([salaryMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setSalaryMan(String(next));
            }}
            aria-label="月給の候補"
          >
            {[20, 25, 30, 40, 50, 70].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
        <div className="field">
          <span className="field__label">扶養している家族</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([family])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setFamily(String(next));
            }}
            aria-label="扶養している家族"
          >
            {[
              ['0', 'なし'],
              ['1', '配偶者'],
              ['2', '配偶者＋1人'],
              ['3', '配偶者＋2人'],
            ].map(([id, label]) => (
              <ToggleButton key={id} id={id} className="preset">
                {label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">人数に入れるのは16歳以上の子どもや親です。15歳以下は天引き額に関係しません。</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={foodId}>
            1か月の食費（税込）
          </label>
          <div className="amount amount--large">
            <input
              id={foodId}
              className="amount__input"
              inputMode="numeric"
              value={food}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setFood(v);
              }}
            />
            <span className="amount__unit">円</span>
          </div>
          <p className="field__hint">スーパーや持ち帰りの分だけを入れます。外食とお酒は税率が変わりません。</p>
        </div>
      </section>

      <article className="slip" aria-label="2027年の変化の結果">
        <header className="slip__head">
          <h2 className="slip__title">
            <TrendingUp size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>2027年の1か月の変化</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">4月からの1か月の差（手取り＋食費）</p>
            <p className="net__amount" aria-live="polite">
              {signed(res.monthly.apr)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              1月の給料からは <span className="num">{signed(res.monthly.jan)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>天引きの所得税（2026年）</dt><dd className="num">{yen(res.withheld2026)}円</dd></div>
          <div className="row"><dt>天引きの所得税（2027年1月から）</dt><dd className="num">{yen(res.withheld2027)}円</dd></div>
          <div className="row"><dt>食費の消費税が下がる分（4月から）</dt><dd className="num">{signed(res.foodSaving)}円</dd></div>
          <div className="row"><dt>厚生年金の上限の引き上げ（9月分から）</dt><dd className="num">{res.pensionIncrease > 0 ? `−${yen(res.pensionIncrease)}` : '0'}円</dd></div>
          <div className="row row--total"><dt>9月分からの1か月の差</dt><dd className="num">{signed(res.monthly.sep)}円</dd></div>
        </dl>
        <p className="slip__note">
          東京都・40歳未満の会社員の目安です。食費は、店の値段が税率どおりに下がった場合の額です。天引きが減った分は、年末調整で戻る額がその分少なくなります。
        </p>
      </article>
    </div>
  );
};

/* ───────── 就業者負担軽減支援金 ───────── */

export const ShienkinTool = () => {
  const revenueId = useId();
  const [revenueMan, setRevenueMan] = useState('350');
  const [children, setChildren] = useState('0');
  const [insured, setInsured] = useState('yes');

  const { first, full } = useMemo(() => {
    const input = { revenue: (Number(revenueMan) || 0) * 10_000, children: Number(children), insured: insured === 'yes' };
    return { first: calculateShienkin(input, 'first'), full: calculateShienkin(input, 'full') };
  }, [revenueMan, children, insured]);
  const limit = (phase: 'first' | 'full') => `${yen(shienkinLimit(Number(children), phase) / 10_000)}万円`;

  return (
    <div className="layout tax-tool__layout">
      <section className="conditions" aria-label="支援金の条件">
        <div className="field">
          <label className="field__label" htmlFor={revenueId}>
            自分の年収（額面）
          </label>
          <div className="amount amount--large">
            <input
              id={revenueId}
              className="amount__input"
              inputMode="numeric"
              value={revenueMan}
              onChange={(e) => {
                const v = toDigits(e.target.value);
                if (v !== null) setRevenueMan(v);
              }}
            />
            <span className="amount__unit">万円</span>
          </div>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            selectedKeys={new Set([revenueMan])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setRevenueMan(String(next));
            }}
            aria-label="年収の候補"
          >
            {[100, 200, 300, 400, 450, 500].map((v) => (
              <ToggleButton key={v} id={String(v)} className="preset">
                {v}万
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">世帯の合計ではなく、1人ずつの年収です。2027年の支給は、2026年の年収で決まります。</p>
        </div>
        <div className="field">
          <span className="field__label">自分の扶養に入れている子ども</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([children])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setChildren(String(next));
            }}
            aria-label="子どもの人数"
          >
            {['0', '1', '2', '3'].map((n) => (
              <ToggleButton key={n} id={n} className="preset">
                {n === '0' ? 'なし' : `${n}人`}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <p className="field__hint">2027・2028年度は16歳未満、2029年度からは19歳未満の子どもを数えます。共働きなら、税金の扶養に入れている親だけに加算されます。</p>
        </div>
        <div className="field">
          <span className="field__label">健康保険と年金</span>
          <ToggleButtonGroup
            className="presets"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={new Set([insured])}
            onSelectionChange={(keys) => {
              const next = [...keys][0];
              if (next !== undefined) setInsured(String(next));
            }}
            aria-label="健康保険と年金"
          >
            <ToggleButton id="yes" className="preset">
              自分で払っている
            </ToggleButton>
            <ToggleButton id="no" className="preset">
              配偶者の扶養
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
      </section>

      <article className="slip" aria-label="支援金の目安">
        <header className="slip__head">
          <h2 className="slip__title">
            <HandCoins size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>支援金の目安</span>
          </h2>
        </header>
        <div className="net">
          <div>
            <p className="net__label">2027年秋からの支給額（年1回）</p>
            <p className="net__amount" aria-live="polite">
              {yen(first)}
              <span className="net__yen">円</span>
            </p>
            <p className="net__rate">
              2029年度からの案では <span className="num">{yen(full)}円</span>
            </p>
          </div>
        </div>
        <dl className="ledger__rows tax-tool__rows">
          <div className="row"><dt>2027・2028年度（1年あたり）</dt><dd className="num">{yen(first)}円</dd></div>
          <div className="row"><dt>0円になる年収（2027・2028年度）</dt><dd className="num">{limit('first')}</dd></div>
          <div className="row"><dt>2029年度から（1年あたり）</dt><dd className="num">{yen(full)}円</dd></div>
          <div className="row"><dt>0円になる年収（2029年度から）</dt><dd className="num">{limit('full')}</dd></div>
        </dl>
        <p className="slip__note">
          {insured === 'no'
            ? '配偶者の会社の扶養に入り、自分で保険料を払っていない人（第3号被保険者）は、内閣府の案内では支援金の対象になりません。'
            : '2026年12月9日の政府案による、給与だけの人の目安です。正式な額と条件は、これから政令で決まります。'}
        </p>
      </article>
    </div>
  );
};
