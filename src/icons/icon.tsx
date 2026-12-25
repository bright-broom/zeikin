import type { FunctionComponent, SVGProps } from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}
export type IconType = FunctionComponent<IconProps>;

/** main は線、soft は下に敷く淡い面。色はどちらも文字の色に合わせる */
export const icon = (main: string, soft?: string): IconType => {
  const Icon: IconType = ({ size = 24, ...rest }) => (
    <svg viewBox="0 0 256 256" width={size} height={size} fill="currentColor" {...rest}>
      {soft && <path d={soft} opacity={0.22} />}
      <path d={main} />
    </svg>
  );
  return Icon;
};
