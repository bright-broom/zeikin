import { PREFECTURES } from '@domain/tax';
import type { Prefecture } from '@domain/tax';
import type { WorldLang } from './types';

/** 都道府県の名前。並びは PREFECTURES と同じ（北海道から沖縄県） */
const ROMAN = 'Hokkaido Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu Shizuoka Aichi Mie Shiga Kyoto Osaka Hyogo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kochi Fukuoka Saga Nagasaki Kumamoto Oita Miyazaki Kagoshima Okinawa'.split(' ');
const KOREAN = '홋카이도 아오모리 이와테 미야기 아키타 야마가타 후쿠시마 이바라키 도치기 군마 사이타마 지바 도쿄 가나가와 니가타 도야마 이시카와 후쿠이 야마나시 나가노 기후 시즈오카 아이치 미에 시가 교토 오사카 효고 나라 와카야마 돗토리 시마네 오카야마 히로시마 야마구치 도쿠시마 가가와 에히메 고치 후쿠오카 사가 나가사키 구마모토 오이타 미야자키 가고시마 오키나와'.split(' ');
const CHINESE = '北海道 青森 岩手 宫城 秋田 山形 福岛 茨城 栃木 群马 埼玉 千叶 东京 神奈川 新潟 富山 石川 福井 山梨 长野 岐阜 静冈 爱知 三重 滋贺 京都 大阪 兵库 奈良 和歌山 鸟取 岛根 冈山 广岛 山口 德岛 香川 爱媛 高知 福冈 佐贺 长崎 熊本 大分 宫崎 鹿儿岛 冲绳'.split(' ');

const NAMES: Record<WorldLang, readonly string[]> = { en: ROMAN, vi: ROMAN, pt: ROMAN, ko: KOREAN, 'zh-Hans': CHINESE };

export const prefectureOptions = (lang: WorldLang): (readonly [Prefecture, string])[] => PREFECTURES.map((p, i) => [p, NAMES[lang][i]] as const);
