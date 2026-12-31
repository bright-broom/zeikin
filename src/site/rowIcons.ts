/*
 * 文章の表の、行の見出しに付ける絵。言葉から決める。
 * 行の6割以上に絵が付き、同じ絵ばかりにならない表だけに付ける（entry-server.tsx の labelCells）。
 */
import {
  Baby, Banknote, Basket, BriefcaseBusiness, Building, CalendarClock, Car, Clock, Coins, CreditCard, FileText, FirstAid, Fuel, GraduationCap, Hammer,
  HandCoins, HandHeart, Handshake, HeartPulse, House, IdCard, KeyRound, Landmark, Laptop, Mailbox, PiggyBank, Plane, ReceiptText, Scale, ShieldCheck, ShoppingBag, ShoppingCart, Signature,
  Smartphone, Store, TrendingUp, Truck, Umbrella, Users, Warning, Wheelchair, Zap,
} from '@icons';
import type { IconType } from '@icons';

const WORDS: readonly [RegExp, IconType][] = [
  [/災害|盗難|地震|火災/, Warning],
  [/ふるさと|寄附|返礼/, Basket],
  [/医療|病院|治療|入院|通院|傷病|病気|けが/, FirstAid],
  [/出産|妊娠|産前|産後|育休|育児|子ども|子の|保育/, Baby],
  [/障害/, Wheelchair],
  [/学生|学費|教育|入学|新卒/, GraduationCap],
  [/配偶者|扶養|家族|夫婦|親族|世帯|相続人/, Users],
  [/ひとり親|寡婦|介護|遺族|亡くな/, HandHeart],
  [/退職|失業|離職|転職|就職|会社員|勤務|仕事/, BriefcaseBusiness],
  [/フリーランス|個人事業|e-Tax|パソコン/, Laptop],
  [/年金|iDeCo|貯|積立|共済/, PiggyBank],
  [/住宅|家屋|家を|マイホーム|建物|家賃|戸建て|マンション|引っ越し/, House],
  [/不動産|土地|登記|名義/, KeyRound],
  [/リフォーム|修繕|工事/, Hammer],
  [/自動車|車/, Car],
  [/ガソリン|燃料|軽油/, Fuel],
  [/株|投資|NISA|配当|債券/, TrendingUp],
  [/暗号資産|利息|利子|預金|金利/, Coins],
  [/クレジット|カード/, CreditCard],
  [/スマホ|アプリ|通信|電話/, Smartphone],
  [/電気|光熱|水道/, Zap],
  [/送料|梱包|引越/, Truck],
  [/旅行|海外|出張/, Plane],
  [/仕入|商品|買い物|食料|食費/, ShoppingCart],
  [/不用品|服|フリマ/, ShoppingBag],
  [/契約|請負|委託/, Handshake],
  [/売上|副業|店/, Store],
  [/印鑑|印紙|署名/, Signature],
  [/健康保険|国民健康|介護保険|生命保険|雇用保険|社会保険|保険/, Umbrella],
  [/健康|検診/, HeartPulse],
  [/マイナンバー|本人確認/, IdCard],
  [/法人|会社/, Building],
  [/国税|税務署|所得税|住民税|税金|消費税/, Landmark],
  [/給料|給与|賞与|ボーナス|手取り|残業|手当/, Banknote],
  [/支援金|補助|給付/, HandCoins],
  [/郵送|書面|届/, Mailbox],
  [/証明|書類|申告書|明細書|領収/, ReceiptText],
  [/期限|いつ|時期|\d月/, CalendarClock],
  [/時間|日数|期間/, Clock],
  [/比べ|どちら/, Scale],
  [/保証|補償/, ShieldCheck],
  [/申請|申告|手続/, FileText],
];

export const rowIcon = (label: string): IconType | null => WORDS.find(([re]) => re.test(label))?.[1] ?? null;
