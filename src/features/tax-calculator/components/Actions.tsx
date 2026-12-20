import { memo, useEffect, useState } from 'react';
import { Button } from 'react-aria-components';
import { Check, Link2, Printer, Share2 } from 'lucide-react';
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
      <Button className="action" onPress={() => void handleCopy()}>
        {copy === 'copied' ? (
          <Check size={16} strokeWidth={2} aria-hidden="true" />
        ) : (
          <Link2 size={16} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>{copy === 'copied' ? texts.actions.copied : texts.actions.copy}</span>
      </Button>
      {native ? (
        <Button className="action" onPress={() => void handleShare()}>
          <Share2 size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{texts.actions.share}</span>
        </Button>
      ) : (
        <Button className="action" onPress={() => window.print()}>
          <Printer size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{texts.actions.print}</span>
        </Button>
      )}
      <p className="actions__note" role="status">
        {copy === 'failed' ? texts.actions.copyFailed : texts.actions.note}
      </p>
    </div>
  );
});
Actions.displayName = 'Actions';
