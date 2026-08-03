/**
 * The app logo — a plum squircle with the white brand mark, drawn from vector
 * data so it stays crisp at any size. The drop-shadow filters from the source
 * SVG are intentionally dropped: react-native-svg's `<filter>` support is
 * unreliable on the New Architecture, and the flat mark reads cleanly without
 * them. Placed on a `Brand` background the squircle blends in and only the
 * white mark shows, which is how the splash uses it.
 *
 * The path `d` strings are exported (not just inlined) so the animated splash
 * (`components/ui/splash-mark.tsx`) can stroke the outer contour and fill the
 * full mark from this single source of truth.
 */
import { SvgXml } from 'react-native-svg';

import { Brand } from '@/constants/theme';

/** Squircle background path (viewBox `0 0 1024 1024`). */
export const LOGO_SQUIRCLE_D =
  'M29 512C29 331.433 29 241.148 67.8257 173.9C93.261 129.845 129.845 93.261 173.9 67.8257C241.148 29 331.433 29 512 29C692.567 29 782.852 29 850.1 67.8257C894.154 93.261 930.739 129.845 956.174 173.9C995 241.148 995 331.433 995 512C995 692.567 995 782.852 956.174 850.1C930.739 894.154 894.154 930.739 850.1 956.174C782.852 995 692.567 995 512 995C331.433 995 241.148 995 173.9 956.174C129.845 930.739 93.261 894.154 67.8257 850.1C29 782.852 29 692.567 29 512Z';

/**
 * The brand mark's outer swirl contour (first subpath). Split out so the splash
 * can stroke-animate just this contour as a self-drawing "pen"; stroking the
 * full mark would draw the inner counter at the same time and look busy.
 */
export const MARK_OUTER_D =
  'M639.358 302.442C653.61 288.812 676.077 288.75 690.401 301.986L691.76 303.301L696.392 308.159C743.319 358.635 760.806 417.456 756.321 474.903C751.77 533.159 724.886 588.096 687.381 631.51C649.898 674.894 599.856 709.062 545.763 723.891C490.99 738.904 431.086 734.118 379.085 697.41C334.981 666.272 318.19 615.953 317.049 567.069C292.3 554.931 266.258 539.843 238.935 521.496L231.715 516.594L230.177 515.484C214.665 503.634 211.118 481.7 222.424 465.599C233.733 449.497 255.754 445.128 272.401 455.364L274.002 456.402L280.58 460.875C296.948 471.865 312.566 481.394 327.417 489.62C336.997 456.001 352.871 423.72 373.785 397.114C405.115 357.253 452.09 325.375 509.638 330.132C561.474 334.418 599.774 361.158 619.543 398.893C638.687 435.434 638.969 479.391 622.239 517.192C605.183 555.731 570.556 587.836 520.748 601.065C484.902 610.585 442.908 609.932 395.524 597.183V597.2C376.664 592.123 356.896 585.113 336.238 576.007C331.604 573.964 327.571 577.084 336.238 582.501C360.632 599.816 394.998 614.329 404.943 619.2C409.643 626.802 415.471 633.039 422.151 637.754C452.893 659.456 488.854 663.433 525.968 653.258C563.763 642.898 601.643 617.914 631.025 583.905C660.384 549.923 679.312 509.206 682.431 469.257C685.375 431.563 674.497 392.84 641.727 357.65L638.489 354.259L637.195 352.864C624.301 338.267 625.113 316.072 639.358 302.442Z';

/** The mark's inner counter (second subpath); rendered as a hole via evenodd. */
const MARK_INNER_D =
  'M503.468 403.17C479.691 401.205 454.598 413.722 432.302 442.087C415.322 463.691 402.474 491.761 395.923 520.646C442.585 536.598 477.36 536.706 501.523 530.289C529.495 522.861 546.268 506.042 554.341 487.803C562.738 468.826 561.877 448.147 553.734 432.605C546.218 418.256 531.086 405.455 503.468 403.17Z';

/** The complete white brand mark (both subpaths), drawn with fill-rule evenodd. */
export const MARK_FULL_D = `${MARK_OUTER_D}${MARK_INNER_D}`;

const LOGO_XML = `<svg viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="${LOGO_SQUIRCLE_D}" fill="${Brand}"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="${MARK_FULL_D}" fill="#ffffff"/>
</svg>`;

export function Logo({ size = 96 }: { size?: number }) {
  return <SvgXml xml={LOGO_XML} width={size} height={size} />;
}
