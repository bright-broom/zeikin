import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* iPhone アプリの設定のうち、外れても最新の iOS では気づけないもの（理由は docs/ios.md「消してはいけない設定」） */
const project = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8');

describe('iPhone アプリの設定', () => {
  it('SwiftUICore を弱く結び付ける（必須のままだと iOS 17 以前で起動しない）', () => {
    expect(project.match(/"-weak_framework",\s*SwiftUICore,/g)).toHaveLength(2);
  });

  it('プライバシーの申告ファイルをアプリに入れる', () => {
    expect(existsSync('ios/App/App/PrivacyInfo.xcprivacy')).toBe(true);
    expect(readFileSync('ios/App/App/PrivacyInfo.xcprivacy', 'utf8')).toContain('NSPrivacyAccessedAPICategoryFileTimestamp');
    expect(project).toContain('PrivacyInfo.xcprivacy in Resources');
  });
});
