import { useSyncExternalStore } from 'react';

/** 2026年分の寄附を締め切る時刻（日本時間の年明け） */
export const FURUSATO_2026_END = Date.parse('2027-01-01T00:00:00+09:00');

const subscribe = () => () => {};

/**
 * 2026年分のふるさと納税が締め切られたか。書き出した HTML は年内の表示にしておき、
 * ブラウザで開いた日が年明けなら切り替える（公開し直さなくても古い期限を見せない）
 */
export const useFurusato2026Closed = () =>
  useSyncExternalStore(subscribe, () => Date.now() >= FURUSATO_2026_END, () => false);
