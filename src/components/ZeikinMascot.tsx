/*
 * ZEIKIN 公式マスコット「番頭たぬき」（フラットな線画＋サイト配色のみのミニマルSVG）。
 * 徳利（お酒）と通い帳（税金・明細・お金）を持つ日本の縁起物「たぬき」を、
 * アイコンでも背景に馴染む挿絵でも使えるシンプルな線画で表現している。
 */

interface ZeikinMascotProps {
  variant?: 'icon' | 'full';
  size?: number;
  className?: string;
  decorative?: boolean;
}

export const ZeikinMascot = ({
  variant = 'icon',
  size,
  className,
  decorative = true,
}: ZeikinMascotProps) => {
  const a11y = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img' as const, 'aria-label': 'ZEIKIN のたぬきキャラクター' };

  if (variant === 'full') {
    const width = size ?? 92;
    const height = Math.round((width * 108) / 120);
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 120 108"
        width={width}
        height={height}
        fill="none"
        className={className}
        {...a11y}
      >
        {/* しっぽ（しま模様） */}
        <path
          d="M84 82 C98 83, 111 75, 110 64 C109 56, 98 56, 89 66"
          fill="#ffffff"
          stroke="#17202b"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M95 62 C100 64, 103 69, 102 75"
          stroke="#1f3f73"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M104 60 C108 62, 109 66, 108 70"
          stroke="#1f3f73"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* 胴体 */}
        <path
          d="M35 60 C30 76, 33 93, 45 97 L75 97 C87 93, 90 76, 85 60 Z"
          fill="#ffffff"
          stroke="#17202b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* お腹の帯（藍）と小判マーク（黄土） */}
        <path d="M35 76 Q60 80 85 76 L85 83 Q60 87 35 83 Z" fill="#1f3f73" />
        <ellipse cx="60" cy="81" rx="5.5" ry="7.2" fill="#a87818" stroke="#17202b" strokeWidth="1.8" />
        <path d="M57.5 81 H62.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />

        {/* 足 */}
        <ellipse cx="47" cy="97.5" rx="7" ry="4" fill="#1f3f73" stroke="#17202b" strokeWidth="2.2" />
        <ellipse cx="73" cy="97.5" rx="7" ry="4" fill="#1f3f73" stroke="#17202b" strokeWidth="2.2" />

        {/* 左の酒徳利（お酒） */}
        <path
          d="M18 62 L24 62 L24 67 C28 69, 30 74, 29 82 C29 86, 26 89, 21 89 C16 89, 13 86, 13 82 C12 74, 14 69, 18 67 Z"
          fill="#ffffff"
          stroke="#17202b"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M16.5 62 H25.5" stroke="#17202b" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M14 75 H28" stroke="#c2412d" strokeWidth="3.2" />
        <path d="M17 81 H25" stroke="#17202b" strokeWidth="1.6" strokeLinecap="round" />

        {/* 左前足（徳利を添える） */}
        <path
          d="M36 66 C30 68, 27 72, 29 76 C31 79, 36 78, 40 75"
          fill="#1f3f73"
          stroke="#17202b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 右の通い帳（帳簿・お金の明細） */}
        <rect
          x="84"
          y="63"
          width="19"
          height="24"
          rx="2"
          fill="#a87818"
          stroke="#17202b"
          strokeWidth="2.2"
        />
        <rect x="88" y="67" width="11" height="14" rx="1" fill="#ffffff" stroke="#17202b" strokeWidth="1.4" />
        <path d="M90.5 71 H96.5 M90.5 74.5 H96.5 M90.5 78 H95" stroke="#17202b" strokeWidth="1.4" strokeLinecap="round" />

        {/* 右前足（通い帳を持つ） */}
        <path
          d="M84 67 C89 69, 91 73, 89 77 C87 79, 83 78, 80 75"
          fill="#1f3f73"
          stroke="#17202b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 頭・耳 */}
        <path
          d="M38 27 C34 15, 43 9, 51 16"
          fill="#ffffff"
          stroke="#17202b"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M40 23 C39 17, 43 14, 48 18" fill="#1f3f73" />
        <path
          d="M82 27 C86 15, 77 9, 69 16"
          fill="#ffffff"
          stroke="#17202b"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M80 23 C81 17, 77 14, 72 18" fill="#1f3f73" />

        {/* 頭の葉っぱ（青竹） */}
        <path
          d="M60 16 C59 9, 66 5, 72 8 C70 14, 65 16, 60 16 Z"
          fill="#2f6f62"
          stroke="#17202b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M61.5 15 L67.5 10.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />

        {/* 顔の輪郭 */}
        <path
          d="M36 40 C36 23, 45 16, 60 16 C75 16, 84 23, 84 40 C84 55, 74 62, 60 62 C46 62, 36 55, 36 40 Z"
          fill="#ffffff"
          stroke="#17202b"
          strokeWidth="2.4"
        />

        {/* アイマスク模様（藍） */}
        <path
          d="M41 38 C41 31, 48 29, 54 33 C56 35, 56 42, 51 44 C45 46, 41 43, 41 38 Z"
          fill="#1f3f73"
        />
        <path
          d="M79 38 C79 31, 72 29, 66 33 C64 35, 64 42, 69 44 C75 46, 79 43, 79 38 Z"
          fill="#1f3f73"
        />

        {/* 目（白丸で愛嬌を出す） */}
        <circle cx="49.5" cy="37.5" r="2.6" fill="#ffffff" />
        <circle cx="70.5" cy="37.5" r="2.6" fill="#ffffff" />

        {/* ほっぺ（朱・控えめ） */}
        <circle cx="43" cy="48" r="2.2" fill="#c2412d" opacity="0.55" />
        <circle cx="77" cy="48" r="2.2" fill="#c2412d" opacity="0.55" />

        {/* 鼻・口 */}
        <ellipse cx="60" cy="44" rx="3.8" ry="2.6" fill="#17202b" />
        <path
          d="M60 46.5 L60 50 M54.5 50 Q57.2 53.2 60 50 Q62.8 53.2 65.5 50"
          stroke="#17202b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const iconSize = size ?? 34;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={iconSize}
      height={iconSize}
      fill="none"
      className={className}
      {...a11y}
    >
      {/* 耳 */}
      <path
        d="M14 25 C10 13, 19 8, 26 15"
        fill="#ffffff"
        stroke="#17202b"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 21 C15 16, 19 13, 23 17" fill="#1f3f73" />
      <path
        d="M50 25 C54 13, 45 8, 38 15"
        fill="#ffffff"
        stroke="#17202b"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M48 21 C49 16, 45 13, 41 17" fill="#1f3f73" />

      {/* 頭の葉っぱ（青竹） */}
      <path
        d="M32 15 C31 8, 38 4, 44 7 C42 13, 37 15, 32 15 Z"
        fill="#2f6f62"
        stroke="#17202b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M33.5 14 L39.5 9.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />

      {/* 顔の輪郭 */}
      <path
        d="M10 37 C10 21, 19 15, 32 15 C45 15, 54 21, 54 37 C54 50, 44 57, 32 57 C20 57, 10 50, 10 37 Z"
        fill="#ffffff"
        stroke="#17202b"
        strokeWidth="2.8"
      />

      {/* たぬきアイマスク（藍） */}
      <path
        d="M15 35 C15 28, 22 26, 27 30 C29 32, 29 38, 24 40 C19 42, 15 39, 15 35 Z"
        fill="#1f3f73"
      />
      <path
        d="M49 35 C49 28, 42 26, 37 30 C35 32, 35 38, 40 40 C45 42, 49 39, 49 35 Z"
        fill="#1f3f73"
      />

      {/* 目 */}
      <circle cx="23" cy="34.5" r="2.6" fill="#ffffff" />
      <circle cx="41" cy="34.5" r="2.6" fill="#ffffff" />

      {/* ほっぺ（朱） */}
      <circle cx="17" cy="44" r="2.2" fill="#c2412d" opacity="0.55" />
      <circle cx="47" cy="44" r="2.2" fill="#c2412d" opacity="0.55" />

      {/* 鼻・口 */}
      <ellipse cx="32" cy="40.5" rx="3.6" ry="2.5" fill="#17202b" />
      <path
        d="M32 43 L32 46.2 M27 46.2 Q29.5 49.2 32 46.2 Q34.5 49.2 37 46.2"
        stroke="#17202b"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
