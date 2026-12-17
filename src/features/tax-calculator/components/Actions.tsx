import { memo, useEffect, useState } from 'react';
import { texts } from '@constants';
import { copyText, isNativeApp, shareableUrl, shareLink } from '../../../platform';

type CopyState = 'idle' | 'copied' | 'failed';

// 明細の下に置く。条件ごと人に送る・紙で残す、の 2 つだけ。
// iPhone アプリには印刷がないので、代わりに共有シートを出す
export const Actions = memo(() => {
  const [copy, setCopy] = useState<CopyState>('idle');
  // サーバーで書き出すときはブラウザとして描き、アプリかどうかは動き出してから決める（hydration をそろえるため）
  const [native, setNative] = useState(false);
  useEffect(() => setNative(isNativeApp()), []);

  useEffect(() => {
    if (copy === 'idle') return;
    const timer = window.setTimeout(() => setCopy('idle'), 2400);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const handleCopy = async () => {
    try {
      await copyText(shareableUrl());
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  const handleShare = async () => {
    try {
      await shareLink(shareableUrl(), texts.actions.shareTitle);
    } catch {
      // 共有シートを閉じただけのときも、ここに来る。何もしない
    }
  };

  return (
    <div className="actions">
      <button type="button" className="action" onClick={handleCopy}>
        {copy === 'copied' ? texts.actions.copied : texts.actions.copy}
      </button>
      {native ? (
        <button type="button" className="action" onClick={handleShare}>
          {texts.actions.share}
        </button>
      ) : (
        <button type="button" className="action" onClick={() => window.print()}>
          {texts.actions.print}
        </button>
      )}
      <p className="actions__note" role="status">
        {copy === 'failed' ? texts.actions.copyFailed : texts.actions.note}
      </p>
    </div>
  );
});
Actions.displayName = 'Actions';
