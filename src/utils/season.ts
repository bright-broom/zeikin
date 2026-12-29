import { TAX_YEAR } from '@domain/tax';
import { useSyncExternalStore } from 'react';

/** TAX_YEAR 年分の寄附を締め切る時刻（日本時間の年明け） */
const FURUSATO_END = Date.parse(`${TAX_YEAR + 1}-01-01T00:00:00+09:00`);

const subscribe = () => () => {};

/**
 * TAX_YEAR 年分のふるさと納税が締め切られたか。書き出した HTML は年内の表示にしておき、
 * ブラウザで開いた日が年明けなら切り替える（公開し直さなくても古い期限を見せない）
 */
export const useFurusatoClosed = () =>
  useSyncExternalStore(subscribe, () => Date.now() >= FURUSATO_END, () => false);
