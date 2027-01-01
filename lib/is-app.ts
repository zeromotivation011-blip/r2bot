/** True when R2BOT was opened from the home screen or the Android app, not in a browser tab. */
export function isApp(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
}
