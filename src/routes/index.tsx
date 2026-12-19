import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Brain,
  Clock,
  Flame,
  HeartPulse,
  Puzzle,
  Sparkles as SparklesIcon,
  CalendarCheck,
  ClipboardCheck,
  Info,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CONFIG, LANDING_ASSESSMENTS } from "@/config";
import { useQuery } from "@tanstack/react-query";
import { listPublishedAssessments } from "@/integrations/supabase/assessments.functions";
import { captureIntentFromUrl, saveIntentSlug } from "@/lib/intent";
import { trackEvent } from "@/lib/analytics";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Avaliação Neuropsicológica Online / Presencial | Caio Machado" },
      {
        name: "description",
        content:
          "Faça uma autoavaliação gratuita de indicativos e entenda se faz sentido agendar uma conversa com o psicólogo Caio Machado.",
      },
      { property: "og:title", content: "Avaliação Neuropsicológica Online / Presencial" },
      {
        property: "og:description",
        content: "Autoavaliação gratuita de indicativos, com orientação para o próximo passo.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://avaliacao.centroeduc.com.br/caio-avaliacao-hero.jpg" },
      { property: "og:url", content: "https://avaliacao.centroeduc.com.br/" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: "Centro Integrado Caio Machado" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Avaliação Neuropsicológica Online / Presencial" },
      {
        name: "twitter:description",
        content: "Autoavaliação gratuita de indicativos, com orientação para o próximo passo.",
      },
      { name: "twitter:image", content: "https://avaliacao.centroeduc.com.br/caio-avaliacao-hero.jpg" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://avaliacao.centroeduc.com.br/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }),
      },
    ],
  }),
  component: LandingHome,
});

const orbitChips = [
  { label: "Autismo", className: "left-[2%] top-[16%]" },
  { label: "TDAH", className: "left-[-2%] top-[38%]" },
  { label: "DI", className: "left-[6%] top-[58%]" },
  { label: "TAG", className: "left-[0%] top-[76%]" },
  { label: "Burnout", className: "right-[4%] top-[8%]" },
  { label: "Borderline", className: "right-[-2%] top-[30%]" },
  { label: "Depressão", className: "right-[0%] top-[52%]" },
  { label: "Superdotação", className: "right-[2%] top-[72%]" },
  { label: "QI", className: "right-[12%] top-[88%]" },
  { label: "TAB", className: "left-[12%] top-[90%]" },
];

const steps = [
  {
    icon: ClipboardCheck,
    title: "Responda a autoavaliação",
    text: "Questionário guiado, gratuito e no seu ritmo. Você escolhe a área que quer observar.",
  },
  {
    icon: Sparkles,
    title: "Receba os indicativos",
    text: "O resultado organiza sinais e domínios. É triagem orientativa, não fecha diagnóstico.",
  },
  {
    icon: CalendarCheck,
    title: "Converse e agende",
    text: "Com o resultado em mãos, você fala com a equipe e define se a avaliação completa faz sentido.",
  },
];

const faqs = [
  {
    question: "A autoavaliação é gratuita mesmo?",
    answer:
      "Sim. Você responde ao questionário e recebe os indicativos sem custo. A avaliação completa, quando indicada, é combinada depois com a equipe.",
  },
  {
    question: "Isso substitui um diagnóstico?",
    answer:
      "Não. É uma triagem orientativa. Diagnóstico e avaliação neuropsicológica exigem processo conduzido por profissional, com entrevista e instrumentos adequados.",
  },
  {
    question: "É online ou presencial?",
    answer:
      "A autoavaliação é online. A conversa e a avaliação completa podem ser online ou presenciais, conforme o caso e a disponibilidade da agenda.",
  },
  {
    question: "Meus dados ficam sigilosos?",
    answer:
      "Sim. As respostas são usadas para triagem e contato da equipe, com acesso restrito. Veja a página de privacidade para os detalhes.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

function LandingHome() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageY = useSpring(useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 56]), {
    stiffness: 90,
    damping: 24,
  });

  useEffect(() => {
    captureIntentFromUrl();
    trackEvent("view_landing");
  }, []);

  const assessmentsQuery = useQuery({
    queryKey: ["published-assessments"],
    queryFn: listPublishedAssessments,
    staleTime: 60_000,
  });
  const assessments =
    assessmentsQuery.data && assessmentsQuery.data.length > 0
      ? assessmentsQuery.data.map((assessment) => ({
          slug: assessment.slug,
          title: assessment.title,
          description: assessment.description || "Autoavaliação gratuita de indicativos.",
          questions: assessment.questions.length,
        }))
      : LANDING_ASSESSMENTS.map((assessment) => ({ ...assessment, questions: 0 }));

  const start = (slug: string) => {
    saveIntentSlug(slug);
    void navigate({ to: "/avaliacoes/$slug", params: { slug } });
  };

  const whatsapp = () => {
    trackEvent("contact_whatsapp");
    const message =
      "Olá! Vi a página de avaliação neuropsicológica e gostaria de agendar uma conversa.";
    window.open(
      `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
    );
  };

  return (
    <main className="overflow-x-clip bg-[#06182e] text-white">
      {/* HERO — igual ao criativo no mobile; desktop em duas colunas, imagem fundida no fundo */}
      <section ref={heroRef} className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_74%_36%,rgba(45,212,191,0.16),transparent_50%),linear-gradient(155deg,#050f1e_0%,#081c36_58%,#06182e_100%)]"
        />

        <div className="relative mx-auto w-full max-w-6xl px-5 pb-12 pt-6 sm:pt-8 lg:pb-16">
          <motion.header
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="relative flex items-center justify-center lg:justify-between"
          >
            <img
              src="/logo-caio-transparente.png"
              alt={CONFIG.clinicName}
              className="h-14 w-auto sm:h-[4.25rem]"
            />
            <Link
              to="/entrar"
              className="absolute right-0 flex min-h-11 items-center rounded-full border border-white/20 bg-white/5 px-4 text-sm font-semibold backdrop-blur transition hover:bg-white/10 lg:static"
            >
              Já tenho conta
            </Link>
          </motion.header>

          <div className="mt-4 grid items-center gap-2 text-center lg:mt-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:text-left">
            <motion.figure
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto aspect-square w-full max-w-[30rem] lg:order-2 lg:max-w-[46rem]"
            >
              <motion.img
                aria-hidden="true"
                src="/cerebro-fundo.webp"
                alt=""
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                transition={{ duration: 1.2, delay: 0.3 }}
                className="pointer-events-none absolute -right-[16%] -top-[10%] w-[92%] max-w-none mix-blend-screen"
              />
              <motion.div
                aria-hidden="true"
                className="absolute inset-[6%] rounded-full border border-teal-300/20"
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
              >
                <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-300 shadow-[0_0_18px_rgba(94,234,212,0.9)]" />
                <span className="absolute bottom-[8%] right-[8%] size-1.5 rounded-full bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.9)]" />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-[15%] rounded-full border border-dashed border-teal-300/25"
              />
              <motion.div
                aria-hidden="true"
                className="absolute inset-[18%] rounded-full bg-teal-400/20 blur-3xl"
                animate={reduceMotion ? undefined : { opacity: [0.45, 0.8, 0.45], scale: [1, 1.08, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.img
                style={{ y: imageY }}
                src="/caio-recortado.webp"
                alt="Caio Machado segurando um modelo de cérebro"
                className="absolute bottom-[-4%] left-1/2 w-[104%] max-w-none -translate-x-1/2 drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)]"
                loading="eager"
              />
              {orbitChips.map((chip, index) => (
                <motion.span
                  key={chip.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.45 + index * 0.09, duration: 0.45 }}
                  className={`absolute z-10 rounded-full border border-teal-200/35 bg-[#0a2748]/85 px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.8)] backdrop-blur ${chip.className}`}
                >
                  <motion.span
                    className="block"
                    animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      delay: index * 0.32,
                      ease: "easeInOut",
                    }}
                  >
                    {chip.label}
                  </motion.span>
                </motion.span>
              ))}
            </motion.figure>

            <div className="relative z-10 lg:order-1">
              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0.28}
                className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.16em] text-teal-200"
              >
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-300 opacity-70" />
                  <span className="relative inline-flex size-2 rounded-full bg-teal-300" />
                </span>
                ONLINE / PRESENCIAL{CONFIG.presencialCity ? ` · ${CONFIG.presencialCity}` : ""}
              </motion.p>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0.36}
                className="mt-4 text-[2.45rem] font-extrabold uppercase leading-[0.98] tracking-tight sm:text-6xl lg:text-[3.65rem]"
              >
                Avaliação Neuropsicológica
                <span className="block bg-gradient-to-r from-amber-300 via-yellow-500 to-amber-600 bg-clip-text text-transparent">
                  Online / Presencial
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0.46}
                className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg lg:mx-0"
              >
                Agende uma avaliação gratuita para um pré-diagnóstico de indicativos com o
                psicólogo {CONFIG.psychologistName}
                {CONFIG.psychologistCrp ? ` (${CONFIG.psychologistCrp})` : ""}.
              </motion.p>

              <motion.a
                href="#autoavaliacoes"
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0.56}
                whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="relative mt-7 inline-flex min-h-14 w-full max-w-md items-center justify-center gap-2 overflow-hidden rounded-full bg-emerald-400 px-8 py-4 text-lg font-extrabold text-emerald-950 shadow-[0_18px_45px_-14px_rgba(52,211,153,0.85)]"
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/45 blur-md"
                  animate={reduceMotion ? undefined : { x: ["0%", "420%"] }}
                  transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
                />
                <span className="relative">Começar autoavaliação gratuita</span>
                <ArrowRight className="relative size-5" />
              </motion.a>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0.64}
                className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-white/65 lg:justify-start"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-teal-300" /> Sigiloso
                </span>
                <span>Sem compromisso</span>
                <span>Resultado orientativo, não é diagnóstico</span>
                <button
                  type="button"
                  onClick={whatsapp}
                  className="font-bold text-teal-300 hover:underline"
                >
                  Falar com a equipe
                </button>
              </motion.p>
            </div>
          </div>
        </div>

      </section>

      {/* ÁREAS / ESCOLHA */}
      <section id="autoavaliacoes" className="relative scroll-mt-6 bg-[#f4f8fb] text-slate-900">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-20">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="text-center"
          >
            <p className="text-xs font-extrabold tracking-[0.2em] text-teal-700">
              AUTOAVALIAÇÃO GRATUITA
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Qual dúvida você quer tirar hoje?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-slate-600">
              Responda em poucos minutos, sem cadastro, e receba seus indicativos na hora.
              Se estiver em dúvida, comece pela área que mais se aproxima da sua queixa principal.
            </p>
          </motion.div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {assessments.map((assessment, index) => {
              const text = `${assessment.slug} ${assessment.title}`.toLowerCase();
              const Icon = text.includes("tdah") || text.includes("aten")
                ? Brain
                : text.includes("autismo") || text.includes("tea")
                  ? Puzzle
                  : text.includes("burnout") || text.includes("esgot")
                    ? Flame
                    : text.includes("depress") || text.includes("humor")
                      ? HeartPulse
                      : SparklesIcon;
              const minutes = assessment.questions
                ? Math.max(2, Math.round(assessment.questions / 4))
                : 3;
              return (
              <motion.button
                key={assessment.slug}
                type="button"
                onClick={() => start(assessment.slug)}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                custom={index * 0.08}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                whileTap={{ scale: 0.99 }}
                className="group relative overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white p-6 text-left shadow-[0_22px_55px_-32px_rgba(8,47,73,0.45)] transition hover:border-teal-400 hover:shadow-[0_30px_70px_-30px_rgba(13,148,136,0.55)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-12 -top-12 size-36 rounded-full bg-teal-50 transition duration-700 group-hover:scale-125"
                />
                <span className="relative flex items-start justify-between gap-3">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#0a2748] text-teal-300 shadow-[0_16px_35px_-16px_rgba(10,39,72,0.8)]">
                    <Icon className="size-7" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold tracking-wide text-emerald-700 ring-1 ring-emerald-200">
                    GRÁTIS · SEM CADASTRO
                  </span>
                </span>
                <span className="relative mt-5 block text-xl font-extrabold leading-snug">
                  {assessment.title}
                </span>
                <span className="relative mt-2 block leading-relaxed text-slate-600">
                  {assessment.description}
                </span>
                <span className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4 text-teal-600" />
                    {assessment.questions ? `${assessment.questions} perguntas · ` : ""}±{minutes} min
                  </span>
                  <span>Resultado na hora</span>
                  <span>Sigiloso</span>
                </span>
                <span className="relative mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-3 font-extrabold text-emerald-950 transition group-hover:bg-emerald-300">
                  Descobrir meus indicativos
                  <ArrowRight className="size-5 transition group-hover:translate-x-1.5" />
                </span>
                <span className="relative mt-3 block text-center text-xs text-slate-500">
                  Você só deixa nome e WhatsApp no final, para desbloquear o resultado.
                </span>
              </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(45,212,191,0.18),transparent_42%),linear-gradient(160deg,#071a30,#0a2748)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-16 sm:py-20">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            Como funciona
          </motion.h2>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.article
                key={step.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                custom={index * 0.1}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                className="rounded-[1.7rem] border border-white/12 bg-white/[0.06] p-6 backdrop-blur"
              >
                <motion.span
                  animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, delay: index * 0.35, ease: "easeInOut" }}
                  className="grid size-14 place-items-center rounded-2xl bg-teal-300/15 text-teal-300 ring-1 ring-teal-300/25"
                >
                  <step.icon className="size-7" />
                </motion.span>
                <p className="mt-5 text-xs font-extrabold tracking-[0.18em] text-amber-400">
                  PASSO {index + 1}
                </p>
                <h3 className="mt-1.5 text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-white/72">{step.text}</p>
              </motion.article>
            ))}
          </div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            className="mt-10 flex flex-col items-center justify-between gap-5 rounded-[1.7rem] border border-amber-400/25 bg-amber-400/10 p-6 text-center sm:p-8 lg:flex-row lg:text-left"
          >
            <div>
              <h3 className="text-2xl font-extrabold">Prefere falar antes de responder?</h3>
              <p className="mt-1.5 text-white/72">
                Chame a equipe no WhatsApp e agende uma conversa online ou presencial.
              </p>
            </div>
            <motion.button
              type="button"
              onClick={whatsapp}
              whileHover={reduceMotion ? undefined : { scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-400 px-8 py-4 text-lg font-extrabold text-emerald-950"
            >
              <MessageCircle className="size-5" />
              Agendar conversa no WhatsApp
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#f4f8fb] text-slate-900">
        <div className="mx-auto w-full max-w-4xl px-5 py-16 sm:py-20">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            Perguntas frequentes
          </motion.h2>
          <div className="mt-8 flex flex-col gap-3">
            {faqs.map((faq, index) => (
              <motion.details
                key={faq.question}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                custom={index * 0.06}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-34px_rgba(8,47,73,0.5)]"
              >
                <summary className="cursor-pointer list-none font-extrabold marker:hidden">
                  {faq.question}
                </summary>
                <p className="mt-2.5 leading-relaxed text-slate-600">{faq.answer}</p>
              </motion.details>
            ))}
          </div>

          <div className="mt-8 flex gap-3 rounded-3xl bg-teal-50 p-5 text-sm leading-relaxed text-teal-950 ring-1 ring-teal-100">
            <Info className="size-5 shrink-0 text-teal-700" />
            <p>
              A autoavaliação é uma ferramenta de triagem de indicativos. Ela não substitui
              avaliação psicológica ou neuropsicológica, não fecha diagnóstico e não indica
              tratamento.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#04101f]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-5 py-10 pb-28 text-center text-sm text-white/60 sm:pb-10">
          <p className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-teal-300" />
            Seus dados são tratados com sigilo.
          </p>
          <p>{CONFIG.clinicName}</p>
          <Link to="/privacidade" className="font-bold text-teal-300 hover:underline">
            Privacidade e uso de dados
          </Link>
        </div>
      </footer>

      <motion.a
        href="#autoavaliacoes"
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-4 bottom-4 z-20 flex min-h-14 items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-4 font-extrabold text-emerald-950 shadow-[0_20px_50px_-16px_rgba(52,211,153,0.9)] sm:hidden"
      >
        Começar autoavaliação gratuita
        <ArrowRight className="size-5" />
      </motion.a>
    </main>
  );
}
