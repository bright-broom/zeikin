import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  Input,
  Label,
  SearchField,
  ToggleButton,
  ToggleButtonGroup,
} from 'react-aria-components';
import {
  Building,
  Building2,
  Calculator,
  Check,
  FileCheck2,
  Home,
  Landmark,
  MapPin,
  PauseCircle,
  RotateCcw,
  Search,
  ShoppingBag,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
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

const AUTHORITY_ICON: Record<TaxAuthority, typeof Landmark> = {
  national: Landmark,
  prefectural: Building2,
  municipal: MapPin,
};

const CATEGORY_ICON: Record<TaxCategory, typeof Wallet> = {
  income: Wallet,
  asset: Home,
  consumption: ShoppingBag,
  other: FileCheck2,
};

const TAXPAYER_ICON: Record<Taxpayer, typeof User> = {
  individual: User,
  corporate: Building,
  both: Users,
};

const AUTHORITY_OPTIONS: { value: AuthorityFilter; label: string; Icon?: typeof Landmark }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'national', label: '国税', Icon: Landmark },
  { value: 'prefectural', label: '道府県税', Icon: Building2 },
  { value: 'municipal', label: '市町村税', Icon: MapPin },
];

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string; Icon?: typeof Wallet }[] = [
  { value: 'all', label: 'すべて' },
  ...CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_LABELS[c], Icon: CATEGORY_ICON[c] })),
];

const TAXPAYER_OPTIONS: { value: TaxpayerFilter; label: string; Icon?: typeof User }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'individual', label: '個人', Icon: User },
  { value: 'corporate', label: '法人', Icon: Building },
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
            <dt>法定税目</dt>
            <dd className="num">
              <strong>{stats.total}</strong>種
            </dd>
          </div>
          <div>
            <dt>
              <Landmark size={13} strokeWidth={2} aria-hidden="true" />
              <span>国税</span>
            </dt>
            <dd className="num">
              <strong>{stats.byAuthority.national}</strong>種
            </dd>
          </div>
          <div>
            <dt>
              <Building2 size={13} strokeWidth={2} aria-hidden="true" />
              <span>道府県税</span>
            </dt>
            <dd className="num">
              <strong>{stats.byAuthority.prefectural}</strong>種
            </dd>
          </div>
          <div>
            <dt>
              <MapPin size={13} strokeWidth={2} aria-hidden="true" />
              <span>市町村税</span>
            </dt>
            <dd className="num">
              <strong>{stats.byAuthority.municipal}</strong>種
            </dd>
          </div>
        </dl>
        <p className="catalog__summary-note">
          課税停止中{stats.suspended}種と、2026年3月末に廃止された{stats.abolished}種を含む。条例による法定外税（宿泊税など）は表の下に整理。
        </p>
      </section>

      <section className="catalog__controls" aria-label="税金の絞り込み">
        <SearchField className="catalog__search" value={query} onChange={setQuery}>
          <Label className="catalog__label">キーワード検索</Label>
          <div className="catalog__search-box">
            <Search size={16} strokeWidth={1.75} className="catalog__search-icon" aria-hidden="true" />
            <Input className="catalog__input" placeholder="税目名・読み・場面（車、家、旅行、給与 など）" />
            {query && (
              <Button className="catalog__clear" aria-label="検索語を消す">
                <X size={15} strokeWidth={2} aria-hidden="true" />
              </Button>
            )}
          </div>
        </SearchField>

        <div className="catalog__filters">
          <div className="catalog__filter-group">
            <span className="catalog__label" id="filter-authority-label">
              国税・地方税
            </span>
            <ToggleButtonGroup
              className="catalog__pills"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={new Set([authority])}
              onSelectionChange={(keys) => {
                const next = [...keys][0];
                if (next) setAuthority(String(next) as AuthorityFilter);
              }}
              aria-labelledby="filter-authority-label"
            >
              {AUTHORITY_OPTIONS.map(({ value, label, Icon }) => (
                <ToggleButton key={value} id={value} className="catalog__pill">
                  {Icon && <Icon size={14} strokeWidth={1.75} aria-hidden="true" />}
                  <span>{label}</span>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </div>

          <div className="catalog__filter-group">
            <span className="catalog__label" id="filter-category-label">
              課税区分
            </span>
            <ToggleButtonGroup
              className="catalog__pills"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={new Set([category])}
              onSelectionChange={(keys) => {
                const next = [...keys][0];
                if (next) setCategory(String(next) as CategoryFilter);
              }}
              aria-labelledby="filter-category-label"
            >
              {CATEGORY_OPTIONS.map(({ value, label, Icon }) => (
                <ToggleButton key={value} id={value} className="catalog__pill">
                  {Icon && <Icon size={14} strokeWidth={1.75} aria-hidden="true" />}
                  <span>{label}</span>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </div>

          <div className="catalog__filter-group">
            <span className="catalog__label" id="filter-taxpayer-label">
              納税者
            </span>
            <ToggleButtonGroup
              className="catalog__pills"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={new Set([taxpayer])}
              onSelectionChange={(keys) => {
                const next = [...keys][0];
                if (next) setTaxpayer(String(next) as TaxpayerFilter);
              }}
              aria-labelledby="filter-taxpayer-label"
            >
              {TAXPAYER_OPTIONS.map(({ value, label, Icon }) => (
                <ToggleButton key={value} id={value} className="catalog__pill">
                  {Icon && <Icon size={14} strokeWidth={1.75} aria-hidden="true" />}
                  <span>{label}</span>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </div>
        </div>

        <div className="catalog__bar">
          <Checkbox className="catalog__check ra-checkbox" isSelected={onlyCalculable} onChange={setOnlyCalculable}>
            <span className="ra-checkbox__box" aria-hidden="true">
              <Check size={13} strokeWidth={2.5} />
            </span>
            <Calculator size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>計算できる税金のみ</span>
          </Checkbox>

          <div className="catalog__bar-right">
            <p className="catalog__result-count" aria-live="polite">
              <strong className="num">{filtered.length}</strong> / <span className="num">{stats.total}</span>種
            </p>
            {isFiltered && (
              <Button className="catalog__reset" onPress={resetFilters}>
                <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>リセット</span>
              </Button>
            )}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="catalog__empty">
          <p>条件に一致する税金はありません。</p>
          <Button className="catalog__reset" onPress={resetFilters}>
            <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>リセット</span>
          </Button>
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
                  <th scope="col">概要・税率目安</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const AuthIcon = AUTHORITY_ICON[item.authority];
                  const CatIcon = CATEGORY_ICON[item.category];
                  const PayerIcon = TAXPAYER_ICON[item.taxpayer];
                  return (
                    <tr
                      key={item.slug}
                      id={item.slug}
                      className={item.status !== 'active' ? 'catalog__row--muted' : undefined}
                    >
                      <th scope="row" className="catalog__name-cell">
                        <a className="catalog__name" href={`/zeikin/${item.slug}/`}>
                          {item.name}
                        </a>
                        <span className="catalog__kana">{item.kana}</span>
                        <span className="catalog__tags">
                          {item.calculatorPath && (
                            <a className="catalog__calc-link" href={item.calculatorPath}>
                              <Calculator size={12} strokeWidth={2} aria-hidden="true" />
                              <span>試算</span>
                            </a>
                          )}
                          {item.status !== 'active' && (
                            <span className="catalog__badge">
                              <PauseCircle size={12} strokeWidth={1.75} aria-hidden="true" />
                              <span>{item.status === 'suspended' ? '停止中' : '廃止'}</span>
                            </span>
                          )}
                        </span>
                      </th>
                      <td className="catalog__meta-cell" data-label="主体">
                        <span className={`catalog__auth catalog__auth--${item.authority}`}>
                          <AuthIcon size={13} strokeWidth={2} aria-hidden="true" />
                          <span>{AUTHORITY_LABELS[item.authority]}</span>
                        </span>
                        <span className="catalog__purpose">{PURPOSE_LABELS[item.purpose]}</span>
                      </td>
                      <td className="catalog__meta-cell" data-label="区分">
                        <span className="catalog__meta-inline">
                          <CatIcon size={13} strokeWidth={1.75} aria-hidden="true" />
                          <span>{CATEGORY_LABELS[item.category]}</span>
                        </span>
                      </td>
                      <td className="catalog__meta-cell" data-label="納税者">
                        <span className="catalog__meta-inline">
                          <PayerIcon size={13} strokeWidth={1.75} aria-hidden="true" />
                          <span>{TAXPAYER_LABELS[item.taxpayer]}</span>
                        </span>
                      </td>
                      <td className="catalog__desc-cell" data-label="概要">
                        <p className="catalog__desc">{item.summary}</p>
                        <p className="catalog__rate">目安：{item.rateSummary}</p>
                        {item.note && <p className="catalog__note">{item.note}</p>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
