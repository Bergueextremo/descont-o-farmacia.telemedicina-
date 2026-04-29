import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Como funciona o atendimento?",
    answer:
      "Você acessa a plataforma pelo celular ou computador, escolhe a especialidade desejada e inicia uma teleconsulta com um médico certificado em poucos minutos. O atendimento é feito por vídeo chamada, com total privacidade e segurança.",
  },
  {
    question: "Quais especialidades estão disponíveis?",
    answer:
      "Oferecemos mais de 20 especialidades, incluindo Clínico Geral, Pediatria, Dermatologia, Cardiologia, Ortopedia, Ginecologia, Psicologia, Nutrição, entre outras. Consulte nosso time para a lista completa.",
  },
  {
    question: "Como recebo minhas receitas e atestados?",
    answer:
      "Após a consulta, o médico emite receitas e atestados digitais com validade legal em todo o território nacional. Os documentos são enviados diretamente para o seu e-mail e ficam disponíveis na plataforma.",
  },
  {
    question: "O plano família cobre quais dependentes?",
    answer:
      "O plano família permite incluir até 4 dependentes (cônjuge, filhos ou pais). Todos os membros têm acesso completo às mesmas especialidades e benefícios do titular.",
  },
  {
    question: "Preciso agendar ou o atendimento é imediato?",
    answer:
      "Para Clínico Geral, Pediatra e Médico da Família, o atendimento é 24 horas e por ordem de chegada, com tempo médio de espera inferior a 10 minutos. Para demais especialidades, é necessário agendamento prévio pela plataforma.",
  },
  {
    question: "Os médicos são certificados?",
    answer:
      "Sim. Todos os profissionais possuem registro ativo no CRM e são verificados pela plataforma. Você consulta com médicos reais, qualificados e habilitados para emitir documentos com validade legal.",
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="py-20 md:py-28 px-4 bg-[hsl(var(--surface))]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            Dúvidas Frequentes
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">
            Tudo o que você precisa saber
          </h2>
          <p className="text-lg text-muted-foreground">
            Respostas rápidas para as perguntas mais comuns sobre nosso serviço.
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqItems.map((item, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-[hsl(var(--surface-elevated))] rounded-xl border border-border px-6 shadow-soft data-[state=open]:shadow-elevated transition-shadow duration-300"
            >
              <AccordionTrigger className="text-left text-base font-semibold text-foreground hover:no-underline py-5">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;
