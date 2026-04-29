import { ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const HowItWorks = () => {
  const scrollToRegistration = () => {
    const element = document.getElementById('pre-registration');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const steps = [
    {
      step: "Primeiro passo",
      title: "CONFIRME SEU PLANO",
    },
    {
      step: "Segundo passo",
      title: "PREENCHA SEUS DADOS",
    },
    {
      step: "Terceiro passo",
      title: "VOCÊ RECEBERÁ UM E-MAIL COM O ACESSO À CLÍNICA ONLINE",
    },
    {
      step: "Quarto passo",
      title: "SEJA ATENDIDO IMEDIATAMENTE",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 md:py-24 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="bg-[hsl(155,50%,15%)] rounded-[2.5rem] p-8 md:p-14 shadow-elevated relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12">
          {/* Background decorator */}
          <div className="absolute right-0 top-0 w-1/2 h-full bg-primary/5 rounded-l-full blur-[80px] pointer-events-none" />

          {/* Left side: Image and Header */}
          <div className="md:w-5/12 z-10 text-center md:text-left">
            <h2 className="text-3xl lg:text-[2.5rem] font-extrabold text-white mb-8 leading-tight">
              Como Funciona o<br />Atendimento
            </h2>
            <div className="relative mx-auto md:mx-0 w-full max-w-[320px] md:max-w-[400px]">
              {/* Optional Placeholder for the Operator Image */}
              <div className="absolute inset-0 bg-white/5 rounded-[3rem] blur-[30px]" />
              <img
                src="/uploads/how-it-works-v2.png"
                alt="Telemedicina na prática"
                className="relative z-10 w-full h-auto object-contain drop-shadow-2xl hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
          </div>

          {/* Right side: Steps */}
          <div className="md:w-6/12 z-10 w-full">
            <div className="space-y-6">
              {steps.map((step, index) => (
                <div key={index} className="border-b border-primary/20 pb-5 last:border-0 last:pb-0">
                  <h3 className="text-primary font-bold text-lg mb-2">
                    {step.step}
                  </h3>
                  <div className="flex items-center gap-3 text-white/90">
                    <ThumbsUp className="w-5 h-5 text-primary shrink-0" />
                    <span className="font-semibold text-[15px]">{step.title}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-white/10">
              <p className="text-white/80 font-bold text-sm italic mb-6">
                TUDO ISSO EM NO MÁXIMO 10 MINUTOS, DA ADESÃO ATÉ A CONSULTA.
              </p>
              <Button
                onClick={scrollToRegistration}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-base font-bold rounded-2xl shadow-lg transition-all duration-300 hover:scale-[1.02] w-full sm:w-auto"
              >
                QUERO MEU VOUCHER
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
