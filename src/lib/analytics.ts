import { CONFIG } from "@/config";

type AnalyticsEvent =
  | "page_view"
  | "view_landing"
  | "start_assessment"
  | "complete_assessment"
  | "lead"
  | "contact_whatsapp"
  | "complete_registration";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

let initialized = false;

function loadScript(src: string): void {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/**
 * Mensuração sem dado de saúde: nenhum evento carrega slug, título da
 * avaliação, respostas, pontuação ou faixa de resultado.
 */
export function initAnalytics(): void {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  const { gtmId, ga4Id, metaPixelId } = CONFIG.analytics;
  window.dataLayer = window.dataLayer ?? [];

  if (gtmId) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${gtmId}`);
  }

  if (ga4Id) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`);
    window.gtag =
      window.gtag ??
      ((...args: unknown[]) => {
        window.dataLayer?.push(args as unknown as Record<string, unknown>);
      });
    window.gtag("js", new Date());
    window.gtag("config", ga4Id, { send_page_view: false });
  }

  if (metaPixelId && !window.fbq) {
    const fbq = ((...args: unknown[]) => {
      const queue = (fbq as { queue?: unknown[][] }).queue ?? [];
      queue.push(args);
      (fbq as { queue?: unknown[][] }).queue = queue;
    }) as Window["fbq"] & { queue?: unknown[][]; loaded?: boolean; version?: string };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    window._fbq = fbq;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", metaPixelId);
  }
}

export function trackEvent(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  initAnalytics();

  window.dataLayer?.push({ event });
  window.gtag?.("event", event, { event_category: "autoavaliacao" });

  const metaEvent =
    event === "page_view"
      ? "PageView"
      : event === "view_landing"
        ? "ViewContent"
        : event === "lead"
          ? "Lead"
          : event === "contact_whatsapp"
            ? "Contact"
            : event === "complete_registration"
              ? "CompleteRegistration"
              : null;
  if (metaEvent) window.fbq?.("track", metaEvent);
}
