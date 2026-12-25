/*
 * 文章と表で説明するページの共通の形。フリーランスと会社員の違い（freelance-diff.tsx）、家の買い方（sumai.tsx）で使う。
 */
import type { ReactNode } from 'react';
import type { IconType } from '@icons';
import { Breadcrumb, ChapterNav, FaqList, Intro, Section } from './blocks';
import type { Faq } from './blocks';
import type { PageSpec } from './content/types';
import { faqLd } from './content/shared';
import { SITE_NAME } from './config';
import { CHAPTERS } from './tree';

interface GuidePage {
  path: string;
  title: string;
  h1: string;
  description: string;
  lead: ReactNode;
  body: ReactNode;
  faqs?: Faq[];
  priority?: number;
  /** よくある質問の後に置くもの（PR 枠など） */
  after?: ReactNode;
}

export const guidePage = ({ path, title, h1, description, lead, body, faqs, priority = 0.8, after }: GuidePage): PageSpec => ({
  path,
  title: `${title}｜${SITE_NAME}`,
  description,
  jsonLd: faqs ? [faqLd(faqs)] : [],
  priority,
  top: (
    <>
      <Breadcrumb items={[{ name: h1 }]} />
      <Intro title={h1}><p className="intro__lead">{lead}</p></Intro>
      {CHAPTERS.some((c) => c.path === path) && <ChapterNav path={path} />}
    </>
  ),
  bottom: (
    <article className="doc">
      {body}
      {faqs && <Section title="よくある質問"><FaqList faqs={faqs} /></Section>}
      {after}
    </article>
  ),
});

/** 文章の表。スマホでは1行を1枚のカードにする */
export const TextTable = ({ caption, head, rows }: { caption?: string; head: readonly string[]; rows: readonly (readonly ReactNode[])[] }) => (
  <div className="doc__scroll">
    <table className="doc__table tax-nonstat">
      {caption && <caption>{caption}</caption>}
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <th scope="row">{r[0]}</th>
            {r.slice(1).map((c, j) => <td key={j} data-label={head[j + 1]}>{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** 数字の表。最後の行を合計にできる */
export const NumTable = ({ caption, head, rows, total = false }: { caption?: string; head: readonly string[]; rows: readonly (readonly ReactNode[])[]; total?: boolean }) => (
  <div className="doc__scroll">
    <table className="doc__table">
      {caption && <caption>{caption}</caption>}
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={total && i === rows.length - 1 ? 'doc__total' : undefined}>
            <th scope="row">{r[0]}</th>
            {r.slice(1).map((c, j) => <td key={j} className="num">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export interface VersusRow {
  Icon: IconType;
  label: string;
  a: string;
  b: string;
  href?: string;
}

/** 2つを項目ごとに並べて比べる図 */
export const Versus = ({ a, b, rows, caption }: { a: string; b: string; rows: readonly VersusRow[]; caption: string }) => (
  <figure className="fig">
    <ul className="versus">
      {rows.map((r) => (
        <li key={r.label}>
          <p><r.Icon size={26} aria-hidden="true" />{r.href ? <a href={r.href}>{r.label}</a> : <span>{r.label}</span>}</p>
          <dl>
            <div><dt>{a}</dt><dd>{r.a}</dd></div>
            <div><dt>{b}</dt><dd>{r.b}</dd></div>
          </dl>
        </li>
      ))}
    </ul>
    <figcaption>{caption}</figcaption>
  </figure>
);

export interface StepItem {
  title: string;
  when?: string;
  text: ReactNode;
  pay?: string;
}

/** 順番のある手続き。番号、時期、すること、そのとき払うもの */
export const Steps = ({ items }: { items: readonly StepItem[] }) => (
  <ol className="steps">
    {items.map((s) => (
      <li key={s.title}>
        <h3>{s.title}{s.when && <small>{s.when}</small>}</h3>
        <p>{s.text}</p>
        {s.pay && <p className="steps__pay"><b>払うもの</b>{s.pay}</p>}
      </li>
    ))}
  </ol>
);
