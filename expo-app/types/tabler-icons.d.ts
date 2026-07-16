/**
 * Per-icon subpath imports from `@tabler/icons-react-native/IconName` keep the
 * bundle small (importing the barrel pulls in all ~12k icons). The package's
 * `exports` map points subpath type declarations at a path that doesn't exist,
 * so we declare the shape here.
 */
declare module '@tabler/icons-react-native/*' {
  import type { FC } from 'react';
  import type { SvgProps } from 'react-native-svg';

  export type TablerIconProps = SvgProps & {
    size?: number | string;
    strokeWidth?: number | string;
    title?: string;
  };

  const Icon: FC<TablerIconProps>;
  export default Icon;
}
