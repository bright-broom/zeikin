import { ExternalLink } from 'lucide-react';
import { a8Ad, prLink } from './affiliates';
import type { AffKey, PrPlacement } from './affiliates';

/** A8.net の広告コードにある属性。border は React の型にないため、まとめて渡す */
const PIXEL_ATTRS = { border: '0', width: 1, height: 1, alt: '' };

/**
 * PR リンクのボタン。すべての PR リンクはこれを使う。
 * A8.net の案件は、規約に従って広告の文言と計測用の画像をそのまま出す（cta は使わない）。
 */
export const PrAnchor = ({ offer, placement, cta, iconSize = 13 }: { offer: AffKey; placement: PrPlacement; cta: string; iconSize?: number }) => {
  const link = prLink(offer, placement);
  const ad = a8Ad(offer);
  if (ad) {
    return (
      <span className="affiliate__a8">
        <a {...link} rel={`nofollow ${link.rel}`} className="affiliate__cta">
          {ad.text}
        </a>
        <img {...PIXEL_ATTRS} src={ad.pixel} />
      </span>
    );
  }
  return (
    <a {...link} className="affiliate__cta">
      <span>{cta}</span>
      <ExternalLink size={iconSize} strokeWidth={1.75} aria-hidden="true" />
    </a>
  );
};
