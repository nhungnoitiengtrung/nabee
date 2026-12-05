// js/ui/env-guard.js — S21: Detect TikTok/FB/Zalo In-App WebView & Request Persistent Storage

export function detectInAppBrowser(userAgent = globalThis.navigator?.userAgent || '') {
  if (/BytedanceWebview|TikTok|musical_ly/i.test(userAgent)) return 'TikTok';
  if (/FBAN|FBAV|FB_IAB/i.test(userAgent)) return 'Facebook';
  if (/Zalo/i.test(userAgent)) return 'Zalo';
  if (/Instagram/i.test(userAgent)) return 'Instagram';
  return null;
}

export function initEnvGuard(bannerEl, textEl, closeBtn) {
  // Request persistent storage on Safari/Chrome where supported
  if (globalThis.navigator?.storage?.persist) {
    globalThis.navigator.storage.persist().catch(() => {});
  }

  const webViewName = detectInAppBrowser();
  if (!webViewName || !bannerEl || !textEl) return webViewName;

  textEl.textContent =
    `Bạn đang mở Nabee trong ${webViewName}. Hãy mở bằng Safari/Chrome (hoặc bấm Sao lưu) để tránh mất tiến độ.`;
  bannerEl.classList.remove('hidden');

  if (closeBtn) {
    closeBtn.addEventListener('click', () => bannerEl.classList.add('hidden'));
  }
  return webViewName;
}
