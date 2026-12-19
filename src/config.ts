// Configuração rápida da clínica
export const CONFIG = {
  clinicName: "Centro Integrado de Psicologia & Desenvolvimento Humano Caio Machado",
  shortName: "Caio Machado",
  psychologistName: "Caio Machado",
  // Preencher antes de anunciar. A home só exibe quando estiver preenchido.
  psychologistCrp: "",
  // Cidade do atendimento presencial. A home só exibe quando estiver preenchida.
  presencialCity: "",
  logoUrl: "/logo-caio-machado.png",
  // Cor principal: edite --primary em src/styles.css
  // Confirmar com o Caio: este é o número que estava no sistema.
  whatsappNumber: "5522997771418", // DDI + DDD + número, só dígitos
  analytics: {
    // Mesma estrutura já usada em centroeduc.com.br. Não duplicar tags no GTM.
    metaPixelId: "2153689228626802",
    gtmId: "GTM-PVTTQQ5R",
    ga4Id: "G-LCZP90YBX0",
  },
};

// Avaliações que a home pública oferece. Os slugs precisam existir e estar
// publicados no Supabase. Não anunciar área sem questionário correspondente.
export const LANDING_ASSESSMENTS = [
  {
    slug: "tdah-adulto",
    title: "Atenção e TDAH em adultos",
    description: "Indicativos de desatenção, hiperatividade e impulsividade na rotina adulta.",
  },
  {
    slug: "rastreio-tea-adultos",
    title: "Autismo em adultos",
    description: "Indicativos relacionados a comunicação, interação social e padrões de comportamento.",
  },
  {
    slug: "rastreio-burnout",
    title: "Burnout e esgotamento",
    description: "Indicativos de exaustão, distanciamento do trabalho e queda de eficácia.",
  },
  {
    slug: "rastreio-sintomas-depressivos",
    title: "Sintomas depressivos",
    description: "Indicativos de humor, energia, interesse e funcionamento no dia a dia.",
  },
] as const;
