/**
 * The app is locked to light mode, so the colour scheme is always `light`.
 * Forcing it here (rather than only in app.json) guarantees light rendering in
 * Expo Go and on devices whose system theme is dark.
 */
export function useColorScheme(): 'light' {
  return 'light';
}
