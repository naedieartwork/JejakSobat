// Safe wrapper around the browser Vibration API for mobile tactile feedback

export function triggerHapticFeedback(pattern: number | number[] = 20): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }

  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore errors in browsers or sandboxed iframes where Vibration API is blocked
  }
}
