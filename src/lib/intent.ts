const INTENT_KEY = "avaliacao_intent_v1";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type AssessmentIntent = {
  slug: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  createdAt: number;
};

function clean(value: string | null | undefined, max = 120): string {
  return (value ?? "").trim().slice(0, max);
}

export function isValidAssessmentSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;
}

export function captureIntentFromUrl(slug?: string): AssessmentIntent | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const intent: AssessmentIntent = {
    slug: clean(slug || params.get("avaliacao"), 80),
    utmSource: clean(params.get("utm_source")),
    utmMedium: clean(params.get("utm_medium")),
    utmCampaign: clean(params.get("utm_campaign")),
    utmContent: clean(params.get("utm_content")),
    createdAt: Date.now(),
  };
  if (!isValidAssessmentSlug(intent.slug) && !intent.utmSource && !intent.utmCampaign) {
    return readIntent();
  }
  try {
    window.localStorage.setItem(INTENT_KEY, JSON.stringify(intent));
  } catch {
    // Sem armazenamento, o fluxo segue sem preservar a intenção.
  }
  return intent;
}

export function saveIntentSlug(slug: string): void {
  if (typeof window === "undefined" || !isValidAssessmentSlug(slug)) return;
  const current = readIntent();
  const intent: AssessmentIntent = {
    slug,
    utmSource: current?.utmSource ?? "",
    utmMedium: current?.utmMedium ?? "",
    utmCampaign: current?.utmCampaign ?? "",
    utmContent: current?.utmContent ?? "",
    createdAt: Date.now(),
  };
  try {
    window.localStorage.setItem(INTENT_KEY, JSON.stringify(intent));
  } catch {
    // Ignora: armazenamento indisponível não pode bloquear o fluxo.
  }
}

export function readIntent(): AssessmentIntent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(INTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AssessmentIntent>;
    const intent: AssessmentIntent = {
      slug: clean(parsed.slug, 80),
      utmSource: clean(parsed.utmSource),
      utmMedium: clean(parsed.utmMedium),
      utmCampaign: clean(parsed.utmCampaign),
      utmContent: clean(parsed.utmContent),
      createdAt: typeof parsed.createdAt === "number" ? parsed.createdAt : 0,
    };
    if (!intent.createdAt || Date.now() - intent.createdAt > MAX_AGE_MS) {
      window.localStorage.removeItem(INTENT_KEY);
      return null;
    }
    return intent;
  } catch {
    return null;
  }
}

export function intentDestination(): string | null {
  const intent = readIntent();
  if (!intent || !isValidAssessmentSlug(intent.slug)) return null;
  return `/avaliacoes/${intent.slug}`;
}

export function clearIntent(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(INTENT_KEY);
  } catch {
    // Ignora.
  }
}
