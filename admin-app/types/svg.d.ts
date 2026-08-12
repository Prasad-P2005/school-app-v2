/**
 * `.svg` files are compiled to React components by react-native-svg-transformer
 * (see metro.config.js), so they import as components, not as asset numbers.
 */
declare module '*.svg' {
  import type React from 'react';
  import type { SvgProps } from 'react-native-svg';

  const content: React.FC<SvgProps>;
  export default content;
}
