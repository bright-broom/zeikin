import { ExternalLink } from '@icons';
import { a8Ad, isRakutenUrl, prLink } from './affiliates';
import type { AffKey, PrPlacement } from './affiliates';

/** 楽天アフィリエイトで紹介するサービスの名前。文言に入っていないときは、これを使ったボタンにする */
const RAKUTEN_NAMES: Partial<Record<AffKey, string>> = { rakutenFurusato: '楽天ふるさと納税', highRewardCard: '楽天カード' };

/** A8.net の広告コードにある属性。border は React の型にないため、まとめて渡す */
const PIXEL_ATTRS = { border: '0', width: 1, height: 1, alt: '' };

/**
 * 楽天アフィリエイトのリンク。ガイドラインで a タグの属性の追加・変更と、リンクの中への画像の追加が禁止されているため、
 * a タグは管理画面が発行する形のままにし、見た目・計測用の属性・アイコンは外側の要素に付ける。
 * 文言は変えてよいが、行き先（楽天ふるさと納税のどのページか）が分かるように書く。
 */
export const RakutenLink = ({ offer, url, text, placement, className, iconSize = 13 }: { offer: AffKey; url: string; text: string; placement: PrPlacement; className: string; iconSize?: number }) => {
  const { 'data-genre': genre } = prLink(offer, placement);
  return (
    <span className={`${className} rakuten-link`} data-offer={offer} data-genre={genre} data-placement={placement}>
      <a href={url} target="_blank" rel="nofollow sponsored noopener" style={{ wordWrap: 'break-word' }}>
        {text}
      </a>
      <ExternalLink size={iconSize} aria-hidden="true" />
    </span>
  );
};

/**
 * PR リンクのボタン。すべての PR リンクはこれを使う。
 * A8.net の案件は、規約に従って広告の文言と計測用の画像をそのまま出す（cta は使わない）。
 * バナーのときは、画像の大きさも変えない。cta は読み上げ用の名前にだけ使う。
 */
export const PrAnchor = ({ offer, placement, cta, iconSize = 13 }: { offer: AffKey; placement: PrPlacement; cta: string; iconSize?: number }) => {
  const link = prLink(offer, placement);
  const ad = a8Ad(offer);
  if (ad?.banner) {
    const { src, width, height } = ad.banner;
    return (
      <span className="affiliate__a8 affiliate__a8--banner">
        <a {...link} rel={`nofollow ${link.rel}`} aria-label={cta}>
          <img {...PIXEL_ATTRS} width={width} height={height} src={src} />
        </a>
        <img {...PIXEL_ATTRS} src={ad.pixel} />
      </span>
    );
  }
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
  const rakuten = RAKUTEN_NAMES[offer];
  if (rakuten && isRakutenUrl(link.href)) {
    const text = cta.includes(rakuten) ? cta : `${rakuten}を見る`;
    return <RakutenLink offer={offer} url={link.href} text={text} placement={placement} className="affiliate__cta" iconSize={iconSize} />;
  }
  return (
    <a {...link} className="affiliate__cta">
      <span>{cta}</span>
      <ExternalLink size={iconSize} aria-hidden="true" />
    </a>
  );
};
