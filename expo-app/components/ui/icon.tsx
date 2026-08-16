import IconAlertTriangle from '@tabler/icons-react-native/IconAlertTriangle';
import IconArrowLeft from '@tabler/icons-react-native/IconArrowLeft';
import IconArrowRight from '@tabler/icons-react-native/IconArrowRight';
import IconBell from '@tabler/icons-react-native/IconBell';
import IconBook from '@tabler/icons-react-native/IconBook';
import IconBrandGoogle from '@tabler/icons-react-native/IconBrandGoogle';
import IconBulb from '@tabler/icons-react-native/IconBulb';
import IconCalendar from '@tabler/icons-react-native/IconCalendar';
import IconChartBar from '@tabler/icons-react-native/IconChartBar';
import IconCheck from '@tabler/icons-react-native/IconCheck';
import IconChevronDown from '@tabler/icons-react-native/IconChevronDown';
import IconChevronLeft from '@tabler/icons-react-native/IconChevronLeft';
import IconChevronRight from '@tabler/icons-react-native/IconChevronRight';
import IconCircleCheckFilled from '@tabler/icons-react-native/IconCircleCheckFilled';
import IconCircleX from '@tabler/icons-react-native/IconCircleX';
import IconClock from '@tabler/icons-react-native/IconClock';
import IconDots from '@tabler/icons-react-native/IconDots';
import IconEye from '@tabler/icons-react-native/IconEye';
import IconEyeOff from '@tabler/icons-react-native/IconEyeOff';
import IconFileText from '@tabler/icons-react-native/IconFileText';
import IconFlask from '@tabler/icons-react-native/IconFlask';
import IconHome from '@tabler/icons-react-native/IconHome';
import IconInbox from '@tabler/icons-react-native/IconInbox';
import IconList from '@tabler/icons-react-native/IconList';
import IconLock from '@tabler/icons-react-native/IconLock';
import IconLogout from '@tabler/icons-react-native/IconLogout';
import IconMail from '@tabler/icons-react-native/IconMail';
import IconPencil from '@tabler/icons-react-native/IconPencil';
import IconPlayerPlayFilled from '@tabler/icons-react-native/IconPlayerPlayFilled';
import IconPlayerStopFilled from '@tabler/icons-react-native/IconPlayerStopFilled';
import IconRefresh from '@tabler/icons-react-native/IconRefresh';
import IconSchool from '@tabler/icons-react-native/IconSchool';
import IconSearch from '@tabler/icons-react-native/IconSearch';
import IconShare3 from '@tabler/icons-react-native/IconShare3';
import IconSparkles from '@tabler/icons-react-native/IconSparkles';
import IconUser from '@tabler/icons-react-native/IconUser';
import IconVolume from '@tabler/icons-react-native/IconVolume';
import IconX from '@tabler/icons-react-native/IconX';
import type { ComponentType } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Central icon set for the app, backed by Tabler icons. Screens reference icons
 * by friendly semantic names; the mapping lives here so the underlying icon
 * library can be swapped in one place. Icons are imported per-file (subpath)
 * to keep the production bundle from including all ~12k Tabler glyphs.
 */
export const ICON_MAP = {
  book: IconBook,
  home: IconHome,
  bell: IconBell,
  'chevron-right': IconChevronRight,
  'chevron-left': IconChevronLeft,
  'chevron-down': IconChevronDown,
  'arrow-left': IconArrowLeft,
  'arrow-right': IconArrowRight,
  share: IconShare3,
  search: IconSearch,
  play: IconPlayerPlayFilled,
  // Read-aloud: a speaker to start, a stop square to interrupt. Deliberately
  // not a muted-speaker glyph — "off" reads as broken sound to a six-year-old,
  // where a stop square reads as "make it quiet".
  volume: IconVolume,
  stop: IconPlayerStopFilled,
  clock: IconClock,
  bulb: IconBulb,
  check: IconCheck,
  'check-circle': IconCircleCheckFilled,
  x: IconX,
  'x-circle': IconCircleX,
  eye: IconEye,
  'eye-off': IconEyeOff,
  inbox: IconInbox,
  user: IconUser,
  list: IconList,
  dots: IconDots,
  'file-text': IconFileText,
  flask: IconFlask,
  school: IconSchool,
  logout: IconLogout,
  mail: IconMail,
  lock: IconLock,
  calendar: IconCalendar,
  chart: IconChartBar,
  alert: IconAlertTriangle,
  refresh: IconRefresh,
  sparkles: IconSparkles,
  pencil: IconPencil,
  google: IconBrandGoogle,
} satisfies Record<string, ComponentType<{ size?: number | string; color?: string; strokeWidth?: number | string; style?: StyleProp<ViewStyle> }>>;

export type IconName = keyof typeof ICON_MAP;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  /** Stroke width for outline icons (ignored by filled variants). */
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

export function Icon({ name, size = 24, color = '#000000', strokeWidth = 2, style }: IconProps) {
  const Glyph = ICON_MAP[name];
  return <Glyph size={size} color={color} strokeWidth={strokeWidth} style={style} />;
}
