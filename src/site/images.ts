import { AFF_GENRE } from './affiliates';
import type { AffKey, OfferGenre } from './affiliates';

/** 分野ごとの写真（public/img/*.webp、448×384）。Gemini で作った素材で、文字・ロゴ・人物は入っていない */
export type TopicImage = 'salary' | 'furusato' | 'house' | 'filing' | 'invest' | 'career' | 'medical' | 'card' | 'coin' | 'family' | 'papers' | 'scale' | 'car';

/** 写真を差し替えたら v を上げる（端末に7日残るため） */
export const imageSrc = (name: TopicImage) => `/img/${name}.webp?v=2`;

const GENRE_IMAGE: Record<OfferGenre, TopicImage> = {
  furusato: 'furusato',
  broker: 'invest',
  career: 'career',
  accounting: 'filing',
  'tax-pro': 'papers',
  fp: 'family',
  'housing-loan': 'house',
  'real-estate': 'house',
  crypto: 'coin',
  card: 'card',
  insurance: 'family',
  car: 'car',
  transfer: 'coin',
  moving: 'house',
  jobs: 'career',
};

/** PR 枠に添える写真。サービスのロゴや画面は使わず、分野が分かる写真にする */
export const offerImage = (offer: AffKey): TopicImage => GENRE_IMAGE[AFF_GENRE[offer]];

const NEXT_IMAGE: Partial<Record<TopicImage, TopicImage>> = { filing: 'salary', house: 'papers', coin: 'card', card: 'filing', furusato: 'family' };

/** 1つの枠に並べる写真。同じ写真が続かないように、2件目からは近い写真に替える */
export const offerImages = (offers: readonly AffKey[]): TopicImage[] => {
  const used = new Set<TopicImage>();
  return offers.map((offer) => {
    const first = offerImage(offer);
    const name = used.has(first) ? (NEXT_IMAGE[first] ?? first) : first;
    used.add(name);
    return name;
  });
};

/** URL から分野を決める。上から順に見て、最初に合ったもの */
const TOPICS: readonly [RegExp, TopicImage][] = [
  [/furusato/, 'furusato'],
  [/^\/?sumai\//, 'house'],
  [/kuruma|jidosha/, 'car'],
  [/jigyo\/chigai/, 'career'],
  [/kinri\/jutaku-loan/, 'house'],
  [/kinri/, 'coin'],
  [/jutaku-loan|jutaku-yosan|housing-loan|koteishisan|fudosan|toroku-menkyo|toshikeikaku/, 'house'],
  [/ideco|toushi|shoken/, 'invest'],
  [/tenshoku|shinsotsu/, 'career'],
  [/iryouhi|shobyo|kogaku/, 'medical'],
  [/shinkoku\/(haigusha|gakusei|nenkin)|zaishoku|jigyo\/kokuho/, 'family'],
  [/invoice|shinkoku\/(kanpu|kigengo|ikura)/, 'filing'],
  [/furima/, 'coin'],
  [/shitsugyo|taishoku\//, 'career'],
  [/ikukyu|shussan/, 'family'],
  [/card/, 'card'],
  [/crypto/, 'coin'],
  [/shienkin|hikaku\/fp|kazoku|sozoku|zoyo|kabe/, 'family'],
  [/kaikei|kojin-jigyo|aoiro|freelance|fukugyo/, 'filing'],
  [/gensen|kakutei|keisan-houhou|privacy|support|zeikin\/|\/taxes/, 'papers'],
  [/hikaku|shindan/, 'scale'],
];

export const topicFor = (path: string): TopicImage => TOPICS.find(([re]) => re.test(path))?.[1] ?? 'salary';
