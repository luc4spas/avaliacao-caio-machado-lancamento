import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CONFIG } from "@/config";

export const Route = createFileRoute("/privacidade")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Privacidade e uso de dados | Caio Machado" },
      {
        name: "description",
        content: "Como os dados da autoavaliação são coletados, usados e protegidos.",
      },
    ],
  }),
  component: PrivacyPage,
});

const sections = [
  {
    title: "Quais dados são coletados",
    text: "Nome, e-mail, WhatsApp, respostas dos questionários, resultado orientativo, data/hora do envio e, quando você chega por um anúncio, parâmetros de origem da campanha. Não pedimos CPF nem documentos para a autoavaliação.",
  },
  {
    title: "Para que os dados são usados",
    text: "Criar e proteger sua conta, registrar a triagem, permitir que a equipe clínica analise os indicativos, entrar em contato para agendamento e medir, de forma agregada, se as campanhas estão funcionando.",
  },
  {
    title: "O que não é compartilhado com plataformas de anúncio",
    text: "Respostas, pontuação, faixa de resultado e conteúdo clínico não são enviados para Meta, Google ou ferramentas de mensuração. Os eventos de campanha são genéricos, como visualização de página, conclusão de cadastro e contato.",
  },
  {
    title: "Base legal e consentimento",
    text: "O cadastro e o envio da autoavaliação dependem do seu consentimento, registrado com data e versão do texto aceito. Você pode revogar o consentimento e pedir a exclusão dos dados pelos canais de contato da clínica, observadas as obrigações legais e profissionais de guarda quando aplicáveis.",
  },
  {
    title: "Quem acessa",
    text: "Somente a equipe autorizada da clínica, com contas individuais e controle de acesso no banco de dados. Participantes não acessam respostas de outras pessoas.",
  },
  {
    title: "Natureza da autoavaliação",
    text: "Os questionários são ferramentas de triagem de indicativos. Eles não substituem avaliação psicológica ou neuropsicológica, não fecham diagnóstico e não indicam tratamento.",
  },
  {
    title: "Seus direitos",
    text: "Você pode pedir confirmação do tratamento, acesso, correção, portabilidade quando aplicável, anonimização ou exclusão de dados desnecessários, além de informações sobre compartilhamentos. Para exercer esses direitos, fale com a equipe pelo WhatsApp informado nesta página.",
  },
];

function PrivacyPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 py-8">
      <header className="mb-8 flex items-center justify-between gap-3">
        <Link to="/" className="rounded-2xl bg-brand-navy px-4 py-2 shadow-soft">
          <img src={CONFIG.logoUrl} alt={CONFIG.clinicName} className="h-11 w-auto" />
        </Link>
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:bg-muted"
        >
          <ArrowLeft className="size-4" /> Voltar
        </Link>
      </header>

      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        Privacidade e uso de dados
      </h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Esta página explica, em linguagem simples, como o {CONFIG.clinicName} trata os dados de
        quem usa a autoavaliação gratuita de indicativos.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        {sections.map((section) => (
          <section
            key={section.title}
            className="rounded-3xl border border-border bg-card p-6 shadow-soft"
          >
            <h2 className="text-lg font-bold">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.text}</p>
          </section>
        ))}
      </div>

      <footer className="mt-10 text-center text-xs text-muted-foreground">
        <p>{CONFIG.clinicName}</p>
        <p className="mt-1">
          Contato da equipe: WhatsApp +{CONFIG.whatsappNumber.replace(/^55/, "55 ")}
        </p>
      </footer>
    </main>
  );
}
