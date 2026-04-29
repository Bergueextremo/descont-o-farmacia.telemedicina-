import { Stethoscope, Calendar, FileText, Pill } from "lucide-react";

const Benefits = () => {
  const benefits = [
    {
      icon: Stethoscope,
      title: "Consultas Médicas\n24 Horas",
    },
    {
      icon: Calendar,
      title: "Agendamento",
    },
    {
      icon: FileText,
      title: "Prontuário Digital",
    },
    {
      icon: Pill,
      title: "Receitas & Atestado",
    },
  ];

  return (
    <section id="benefits" className="py-20 md:py-24 px-4 bg-background">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="bg-[hsl(155,50%,15%)] rounded-[2rem] p-10 shadow-elevated border hover:border-primary/30 border-transparent hover:shadow-[0_0_30px_rgba(132,204,22,0.15)] transition-all duration-300 group flex flex-col items-center justify-center min-h-[220px] text-center"
            >
              <div className="mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <benefit.icon className="w-16 h-16 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-white whitespace-pre-line leading-tight">
                {benefit.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;
