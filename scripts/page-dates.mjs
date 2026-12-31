/*
 * ページごとの「最終更新日」。本文の文字からハッシュを作り、前に記録した値と比べる。
 * 変わったページだけ、その日の日付にする（ビルドした日を更新日にしない）。
 * 記録は scripts/page-dates.json。npm run build が書き直すので、変更と一緒にコミットする。
 */
import { createHash } from 'node:crypto';

/** タグを除いた文字。`<` で区切るので、結果に `<` は残らない */
const textOf = (html) =>
  html
    .split('<')
    .map((part, i) => (i === 0 ? part : part.slice(part.indexOf('>') + 1)))
    .join(' ');

/** 比べる文字。頭と足、計算機、PR の枠、日付の行は除く（文章と表が変わったときだけ更新にするため） */
export const contentText = (html) => {
  let s = html.includes('<div class="site">') ? html.slice(html.indexOf('<div class="site">')) : html;
  s = s.replace(/<header class="masthead[\s\S]*?<\/header>/, '').replace(/<footer class="site-footer[\s\S]*$/, '');
  // 計算機は、置いた場所から本文（article）の始まりまで
  s = s.replace(/<div id="root"[\s\S]*?(?=<article class="doc|$)/, '');
  // ページの間の案内（章の並び、前と次、隣のページ、スマホの下のメニュー）
  s = s.replace(/<nav class="(?:chapters|readnext|toc|tabbar)[\s\S]*?<\/nav>/g, '');
  s = s.replace(/<p class="page-date">[\s\S]*?<\/p>/g, '');
  s = s.replace(/<section class="(?:doc__section )?affiliate[\s\S]*?<\/section>/g, '');
  s = s.replace(/<a [^>]*sponsored[^>]*>[\s\S]*?<\/a>/g, '');
  s = s.replace(/https:\/\/[a-z0-9.-]*(?:zeikin-tedori\.pages\.dev|zeikin\.brightbroom\.dpdns\.org|zeikin\.bright-broom\.com)/g, '');
  // ドメインを移しても、本文が同じなら日付を動かさない
  if (process.env.VITE_SITE_URL) s = s.replaceAll(process.env.VITE_SITE_URL.replace(/\/$/, ''), '');
  // 提携の設定（環境変数）で出たり消えたりする注記
  s = s.replace(/広告の提携があるサービスを先に表示しています。並び順は優劣や計算結果とは関係ありません。/g, '');
  return textOf(s).replace(/\s+/g, ' ').trim();
};

/** 広告の設定で比較カードの並び順が変わるので、順番は見ない */
export const contentHash = (html) =>
  createHash('sha256').update(contentText(html).split(' ').sort().join(' ')).digest('hex').slice(0, 12);

/** 記録と比べて日付を決める。返す records はそのまま保存できる */
export const datePages = (pages, records, today) => {
  const next = {};
  for (const { path, body } of pages) {
    const hash = contentHash(body);
    const old = records[path];
    next[path] = old && old.hash === hash ? old : { hash, date: today };
  }
  return next;
};
