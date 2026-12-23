import { imageSrc } from './images';
import type { TopicImage } from './images';

/** 飾りの写真。意味は隣の文字が伝えるので、読み上げでは飛ばす */
export const TopicPhoto = ({ name, className, eager = false }: { name: TopicImage; className?: string; eager?: boolean }) => (
  <img src={imageSrc(name)} width={448} height={384} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} />
);
