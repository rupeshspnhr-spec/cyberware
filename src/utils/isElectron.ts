/**
 * Detects whether CyberAware is executing inside the native Electron desktop application
 * or running as a standard web application in a browser.
 */
export function isElectron(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  // 1. Check window.electronAPI exposed by preload script
  if ((window as any).electronAPI?.isElectron === true) {
    return true;
  }

  // 2. Check navigator userAgent for Electron indicator
  if (typeof navigator !== 'undefined' && navigator.userAgent) {
    if (/electron\//i.test(navigator.userAgent)) {
      return true;
    }
  }

  // 3. Check process.versions.electron if exposed
  if (typeof (window as any).process?.versions?.electron !== 'undefined') {
    return true;
  }

  return false;
}
