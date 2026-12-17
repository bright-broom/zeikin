import type { CapacitorConfig } from '@capacitor/cli';

/*
 * iPhone アプリ（Capacitor）。計算機だけの版（npm run build:app → dist-app）をアプリに同梱する。
 * 通信はせず、すべて端末の中で動く。手順は docs/ios.md。
 */
const config: CapacitorConfig = {
  appId: 'io.github.brightbroom.zeikin',
  appName: 'ZEIKIN',
  webDir: 'dist-app',
  backgroundColor: '#e6ecf1',
  ios: {
    contentInset: 'never',
    backgroundColor: '#e6ecf1',
    // リンクを長押ししたときのプレビューは出さない（アプリらしい操作に寄せる）
    allowsLinkPreview: false,
    scrollEnabled: true,
  },
};

export default config;
