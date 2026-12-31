/*
 * ページの絵。どのページにも1つずつ決まった絵があり、入口・見出し・検索・隣のページの並びで同じ絵を出す。
 * 案内の表示と同じで、「絵を見ればどこへ行くか分かる」ようにするため。
 */
import { BookOpenCheck, Globe, House, ShieldCheck, MessagesSquare, FileText, Wrench, LayoutGrid } from '@icons';
import type { IconType } from '@icons';
import * as P from './pages';
import { TAX_ICON } from './taxIcons';
import { AREAS, CHAPTERS, INFO, parentOf } from './tree';

const OWN: Record<string, IconType> = {
  '/': House,
  [P.METHOD_PATH]: BookOpenCheck,
  [P.POLICY_PATH]: ShieldCheck,
  [P.PRIVACY_PATH]: FileText,
  [P.SUPPORT_PATH]: MessagesSquare,
  [P.SEISAKU_PATH]: Wrench,
  [P.EMBED_PATH]: LayoutGrid,
};

const icons = new Map<string, IconType>();
for (const a of AREAS) for (const g of a.groups) for (const i of g.items) if (!icons.has(i.path)) icons.set(i.path, i.Icon);
for (const a of AREAS) icons.set(a.path, a.Icon);
for (const c of CHAPTERS) icons.set(c.path, c.Icon);
for (const i of INFO) icons.set(i.path, i.Icon);
for (const [path, Icon] of Object.entries(OWN)) icons.set(path, Icon);

/** 絵が決まっていないページは、1つ上のページの絵を使う */
export const iconOf = (to: string): IconType => {
  const path = to.split(/[#?]/)[0];
  const tax = TAX_ICON[/^\/zeikin\/([^/]+)\/$/.exec(path)?.[1] ?? ''];
  if (tax) return tax;
  let at: string | null = path;
  while (at && at !== '/') {
    const Icon = icons.get(at);
    if (Icon) return Icon;
    at = parentOf(at);
  }
  return path === '/' ? House : /^\/(en|zh|ko|vi|pt)\//.test(path) ? Globe : FileText;
};
