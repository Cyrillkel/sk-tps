declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const scriptId = "google-tag-manager";

export function isGoogleTagManagerRunning() {
  return document.getElementById(scriptId) !== null;
}

export function loadGoogleTagManager(id: string) {
  if (isGoogleTagManagerRunning()) return;

  window.dataLayer ??= [];
  window.gtag ??= function () {
    // eslint-disable-next-line prefer-rest-params -- Match Google's snippet: queue an arguments object.
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());

  const script = document.createElement("script");
  script.id = scriptId;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}
