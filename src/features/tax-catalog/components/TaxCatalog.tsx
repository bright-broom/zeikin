import { useEffect, useMemo, useState } from 'react';
import {
  AUTHORITY_LABELS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  getTaxCatalogStats,
  JAPAN_TAXES,
  PURPOSE_LABELS,
  TAXPAYER_LABELS,
} from '@domain/taxes';
import type { TaxAuthority, TaxCategory, TaxItem, Taxpayer } from '@domain/taxes';

type AuthorityFilter = 'all' | TaxAuthority;
type CategoryFilter = 'all' | TaxCategory;
type TaxpayerFilter = 'all' | Exclude<Taxpayer, 'both'>;

const AUTHORITY_OPTIONS: { value: AuthorityFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'national', label: '国税' },
  { value: 'prefectural', label: '道府県税' },
  { value: 'municipal', label: '市町村税' },
];

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  ...CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
];

const TAXPAYER_OPTIONS: { value: TaxpayerFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'individual', label: '個人' },
  { value: 'corporate', label: '法人' },
];

const isCategory = (v: string | null): v is TaxCategory =>
  v === 'income' || v === 'asset' || v === 'consumption' || v === 'other';

const isAuthority = (v: string | null): v is TaxAuthority =>
  v === 'national' || v === 'prefectural' || v === 'municipal';

const matchesQuery = (item: TaxItem, normalized: string): boolean => {
  if (!normalized) return true;
  const haystack = [
    item.name,
    item.kana,
    item.summary,
    item.rateSummary,
    item.note ?? '',
    ...item.scenes,
    AUTHORITY_LABELS[item.authority],
    CATEGORY_LABELS[item.category],
    PURPOSE_LABELS[item.purpose],
  ]
    .join(' ')
    .toLowerCase();
  return normalized.split(/\s+/).every((token) => haystack.includes(token));
};

export const TaxCatalog = () => {
  const [authority, setAuthority] = useState<AuthorityFilter>('all');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [taxpayer, setTaxpayer] = useState<TaxpayerFilter>('all');
  const [onlyCalculable, setOnlyCalculable] = useState(false);
  const [query, setQuery] = useState('');

  // トップページの区分リンク（/zeikin/?category=income 等）から来た場合に初期絞り込みを反映する
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    const auth = params.get('authority');
    const q = params.get('q');
    if (isCategory(cat)) setCategory(cat);
    if (isAuthority(auth)) setAuthority(auth);
    if (q) setQuery(q);
  }, []);

  const stats = useMemo(() => getTaxCatalogStats(JAPAN_TAXES), []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return JAPAN_TAXES.filter((item) => {
      if (authority !== 'all' && item.authority !== authority) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (taxpayer !== 'all' && item.taxpayer !== 'both' && item.taxpayer !== taxpayer) return false;
      if (onlyCalculable && !item.calculatorPath) return false;
      return matchesQuery(item, normalized);
    });
  }, [authority, category, taxpayer, onlyCalculable, query]);

  const isFiltered =
    authority !== 'all' || category !== 'all' || taxpayer !== 'all' || onlyCalculable || query.trim() !== '';

  const resetFilters = () => {
    setAuthority('all');
    setCategory('all');
    setTaxpayer('all');
    setOnlyCalculable(false);
    setQuery('');
  };

  return (
    <div className="catalog">
      <section className="catalog__summary" aria-label="収録税目数">
        <dl className="catalog__counts">
          <div>
            <dt>法定税目 合計</dt>
            <dd className="num">
              <strong>{stats.total}</strong>種
            </dd>
          </div>
          <div>
            <dt>国税</dt>
            <dd className="num">
              <strong>{stats.byAuthority.national}</strong>種
            </dd>
          </div>
          <div>
            <dt>道府県税</dt>
            <dd className="num">
              <strong>{stats.byAuthority.prefectural}</strong>種
            </dd>
          </div>
          <div>
            <dt>市町村税</dt>
            <dd className="num">
              <strong>{stats.byAuthority.municipal}</strong>種
            </dd>
          </div>
        </dl>
        <p className="catalog__summary-note">
          うち課税停止中の{stats.suspended}種（地価税・特別土地保有税）を含みます。自治体が条例で独自に設ける法定外税（宿泊税など）は表の下にまとめています。
        </p>
      </section>

      <section className="catalog__controls" aria-label="税金の絞り込み">
        <div className="catalog__search">
          <label className="catalog__label" htmlFor="tax-catalog-search">
            キーワードで探す
          </label>
          <input
            id="tax-catalog-search"
            type="search"
            className="catalog__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="税目名・読み・場面（例：車、家、旅行、給与、たばこ）"
          />
        </div>

        <div className="catalog__filters">
          <div className="catalog__filter-group">
            <span className="catalog__label" id="filter-authority-label">
              国税・地方税
            </span>
            <div className="catalog__pills" role="group" aria-labelledby="filter-authority-label">
              {AUTHORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={authority === opt.value ? 'catalog__pill catalog__pill--active' : 'catalog__pill'}
                  aria-pressed={authority === opt.value}
                  onClick={() => setAuthority(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="catalog__filter-group">
            <span className="catalog__label" id="filter-category-label">
              課税の区分
            </span>
            <div className="catalog__pills" role="group" aria-labelledby="filter-category-label">
              {CATEGORY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={category === opt.value ? 'catalog__pill catalog__pill--active' : 'catalog__pill'}
                  aria-pressed={category === opt.value}
                  onClick={() => setCategory(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="catalog__filter-group">
            <span className="catalog__label" id="filter-taxpayer-label">
              主な納税者
            </span>
            <div className="catalog__pills" role="group" aria-labelledby="filter-taxpayer-label">
              {TAXPAYER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={taxpayer === opt.value ? 'catalog__pill catalog__pill--active' : 'catalog__pill'}
                  aria-pressed={taxpayer === opt.value}
                  onClick={() => setTaxpayer(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="catalog__bar">
          <label className="catalog__check">
            <input
              type="checkbox"
              checked={onlyCalculable}
              onChange={(e) => setOnlyCalculable(e.target.checked)}
            />
            <span>ZEIKINで計算できる税金だけ表示</span>
          </label>

          <div className="catalog__bar-right">
            <p className="catalog__result-count" aria-live="polite">
              <span className="num">{stats.total}</span>種中 <strong className="num">{filtered.length}</strong>種を表示
            </p>
            {isFiltered && (
              <button type="button" className="catalog__reset" onClick={resetFilters}>
                条件を戻す
              </button>
            )}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="catalog__empty">
          <p>条件に一致する税金はありません。</p>
          <button type="button" className="catalog__reset" onClick={resetFilters}>
            条件を戻す
          </button>
        </div>
      ) : (
        <div className="catalog__paper">
          <div className="catalog__scroll">
            <table className="catalog__table">
              <thead>
                <tr>
                  <th scope="col">税目名</th>
                  <th scope="col">主体・使途</th>
                  <th scope="col">区分</th>
                  <th scope="col">納税者</th>
                  <th scope="col">何にかかるか・税率の目安</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.slug} id={item.slug} className={item.status === 'suspended' ? 'catalog__row--muted' : undefined}>
                    <th scope="row" className="catalog__name-cell">
                      <a className="catalog__name" href={`/zeikin/${item.slug}/`}>
                        {item.name}
                      </a>
                      <span className="catalog__kana">{item.kana}</span>
                      <span className="catalog__tags">
                        {item.calculatorPath && (
                          <a className="catalog__calc-link" href={item.calculatorPath}>
                            計算する
                          </a>
                        )}
                        {item.status === 'suspended' && <span className="catalog__badge">課税停止中</span>}
                      </span>
                    </th>
                    <td className="catalog__meta-cell" data-label="主体・使途">
                      <span className={`catalog__auth catalog__auth--${item.authority}`}>
                        {AUTHORITY_LABELS[item.authority]}
                      </span>
                      <span className="catalog__purpose">{PURPOSE_LABELS[item.purpose]}</span>
                    </td>
                    <td className="catalog__meta-cell" data-label="区分">
                      {CATEGORY_LABELS[item.category]}
                    </td>
                    <td className="catalog__meta-cell" data-label="納税者">
                      {TAXPAYER_LABELS[item.taxpayer]}
                    </td>
                    <td className="catalog__desc-cell" data-label="概要・税率">
                      <p className="catalog__desc">{item.summary}</p>
                      <p className="catalog__rate">目安：{item.rateSummary}</p>
                      {item.note && <p className="catalog__note">{item.note}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
