import { Check, Star, Users, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const PricingPlans = () => {
  const phoneNumber = "556196815045";

  const openWhatsApp = (planName: string) => {
    const message = encodeURIComponent(
      `Olá! Tenho interesse no *Plano ${planName}* do Saúde nas Cidades. Gostaria de saber mais detalhes.`
    );
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, "_blank");
  };

  const plans = [
    {
      name: "Público Geral",
      subtitle: "(Consulta com Clínico Geral)",
      price: "R$ 30,00",
      badge: "Por Consulta",
      highlighted: true,
      description: "Pagamento único por atendimento",
      features: [
        "ATUALIZAR OU OBTER RECEITUÁRIOS",
        "SOLICITAR EXAMES",
        "ATESTADOS MÉDICOS",
        "SOMENTE COM CLÍNICO GERAL",
        "ATENDIMENTO VIRTUAL",
        "SEM FILAS",
        "SEM BUROCRACIAS",
      ],
    },
    {
      name: "Plano Família",
      subtitle: "(1 Titular + 4 Dependentes)",
      price: "R$ 149,00",
      badge: "Mensal",
      highlighted: false,
      description: "Cobrança recorrente (sem ocupar o limite do cartão)",
      features: [
        "SEM LIMITE DE CONSULTAS",
        "CONSULTA COM MÉDICO CLÍNICO GERAL",
        "PRONTO ATENDIMENTO VIRTUAL 24H",
        "ATENDIMENTO MÉDICO EM CASA VIA CELULAR",
        "SEM FILAS",
        "SEM BUROCRACIAS",
        "19 ESPECIALIDADES",
      ],
    },
  ];

  return (
    <section id="pricing" className="py-20 md:py-28 px-4 relative overflow-hidden bg-white">
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#113A5D] mb-4">
            Nossos planos
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-[2rem] border transition-all duration-300 flex flex-col ${plan.highlighted
                ? "bg-white border-[#84CC16] shadow-xl"
                : "bg-white border-gray-200 shadow-md"
                }`}
            >
              {/* Dynamic Badge */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0c261c] text-white px-10 py-1.5 rounded-full text-sm font-bold z-20 border-2 border-[#84CC16] shadow-lg whitespace-nowrap">
                {plan.badge}
              </div>
              {/* Header */}
              <div className={`py-8 text-center rounded-t-[2rem] ${plan.highlighted
                ? "bg-[#84CC16] text-white"
                : "bg-[hsl(155,50%,15%)] text-white"
                }`}>
                <h3 className="text-2xl font-bold">{plan.name}</h3>
                {plan.subtitle && (
                  <p className="text-sm font-medium mt-1">{plan.subtitle}</p>
                )}
              </div>

              {/* Features */}
              <div className="p-8 flex-grow">
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <Check className="w-5 h-5 text-[#84CC16] stroke-[3]" />
                      </div>
                      <span className="text-sm text-gray-700 font-bold uppercase">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="text-center mb-6 mt-auto">
                  <div className={`text-4xl font-extrabold mb-1 ${plan.highlighted ? "text-[#84CC16]" : "text-[#113A5D]"
                    }`}>
                    {plan.price}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {plan.description}
                  </p>
                </div>

                <Button
                  onClick={() => openWhatsApp(plan.name)}
                  className={`w-full py-6 text-base font-bold rounded-2xl transition-all duration-300 gap-2 ${plan.highlighted
                    ? "bg-[#84CC16] text-[#113A5D] hover:bg-[#84CC16]/90 shadow-lg"
                    : "bg-[#84CC16] text-[#113A5D] hover:bg-[#84CC16]/90 shadow-md"
                    }`}
                >
                  ➔ Quero esse plano
                </Button>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Fale com um consultor e descubra o plano ideal para você.
        </p>
      </div>
    </section>
  );
};

export default PricingPlans;
