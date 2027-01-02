import { SITE_URL } from '../site/config';

/*
 * 動いている場所（ブラウザか iPhone アプリか）による違いをここに集める。
 * アプリ用の部品（@capacitor/*）は、アプリの中で動いているときだけ読み込む。ブラウザでは読まない。
 */

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
}

/** iPhone アプリ（Capacitor）の中で動いているか */
export const isNativeApp = (): boolean =>
  typeof window !== 'undefined' &&
  Boolean((window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor?.isNativePlatform?.());

/**
 * 人に送るときの URL。アプリの中の URL（capacitor://localhost/...）は相手が開けないので、
 * 同じ条件の Web 版の URL にする
 */
export const shareableUrl = (): string =>
  isNativeApp() ? `${SITE_URL}/keisan/${window.location.hash}` : window.location.href;

export const copyText = async (text: string): Promise<void> => {
  if (isNativeApp()) {
    const { Clipboard } = await import('@capacitor/clipboard');
    await Clipboard.write({ string: text });
    return;
  }
  await navigator.clipboard.writeText(text);
};

/** アプリの共有シートを出す（メッセージ・メール・メモなどに送れる） */
export const shareLink = async (url: string, title: string): Promise<void> => {
  const { Share } = await import('@capacitor/share');
  await Share.share({ title, url, dialogTitle: title });
};

/**
 * 計算機の結果を、短い文とページの URL で送る。スマホとアプリでは共有シートを出し、ないときは文をコピーする。
 * 結果の文に何を入れるかは、呼ぶ側で決める（年収などの額は、利用者が気づかずに送らないよう入れない）
 */
export const shareResult = async (text: string, path: string): Promise<'shared' | 'copied'> => {
  const url = webPageUrl(path);
  if (isNativeApp()) {
    const { Share } = await import('@capacitor/share');
    await Share.share({ text, url, dialogTitle: text });
    return 'shared';
  }
  if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
    await navigator.share({ text, url });
    return 'shared';
  }
  await copyText(`${text}\n${url}`);
  return 'copied';
};

const toBase64 = (data: string | Uint8Array): string => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
};

/**
 * アプリの中では、ファイルを一時的な場所に書いてから共有シートを出す
 * （WKWebView ではブラウザのようなダウンロードができないため）。
 * 保存先（ファイル App・AirDrop・メールなど）は利用者が選ぶ
 */
export const saveFileInApp = async (data: string | Uint8Array, fileName: string): Promise<void> => {
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([
    import('@capacitor/filesystem'),
    import('@capacitor/share'),
  ]);
  const { uri } = await Filesystem.writeFile({ path: fileName, data: toBase64(data), directory: Directory.Cache });
  try {
    await Share.share({ title: fileName, files: [uri] });
  } catch (error) {
    // 共有シートを閉じただけなら失敗ではない
    if (!/cancel/i.test(String((error as Error)?.message ?? error))) throw error;
  }
};

/** Web 版のページの URL（アプリから計算方法・プライバシー・サポートを開くため） */
export const webPageUrl = (path: string): string => `${SITE_URL}${path}`;
