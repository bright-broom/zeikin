/*
 * ZEIKIN 公式マスコット「たぬき」（ワンカラー・フラット線画の透過PNG）。
 * 徳利（お酒）と通い帳（税金・帳簿・お金）を持つ日本の縁起物「たぬき」を、
 * 机の背景にも白い明細にも自然に馴染む墨一色（#17202b）の線画で表現している。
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
  if (variant === 'full') {
    const height = size ?? 96;
    const width = Math.round((height * 262) / 320);
    return (
      <img
        src="/mascot-full.png"
        width={width}
        height={height}
        alt={decorative ? '' : '徳利と帳簿を持つZEIKINのたぬきキャラクター'}
        aria-hidden={decorative ? true : undefined}
        decoding="async"
        className={className}
      />
    );
  }

  const height = size ?? 34;
  const width = Math.round((height * 137) / 160);
  return (
    <img
      src="/mascot-icon.png"
      width={width}
      height={height}
      alt={decorative ? '' : 'ZEIKINのたぬきアイコン'}
      aria-hidden={decorative ? true : undefined}
      decoding="async"
      className={className}
    />
  );
};
