import { Heart, Baby, Brain, Bone, Stethoscope, Activity, Users, Apple, Sun, Droplet, Shield, Clock, Wind, Utensils, Feather, MessageSquare } from "lucide-react";

const Specialties = () => {
  const specialties = [
    { icon: Stethoscope, name: "Clínico Geral", available: "24h" },
    { icon: Heart, name: "Cardiologista" },
    { icon: MessageSquare, name: "Psicologia", available: "Seg-Sex" },
    { icon: Baby, name: "Pediatria", available: "24h" },
    { icon: Users, name: "Médico da Família", available: "24h" },
    { icon: Sun, name: "Dermatologista" },
    { icon: Activity, name: "Endocrinologista" },
    { icon: Users, name: "Ginecologista" },
    { icon: Droplet, name: "Nefrologista" },
    { icon: Brain, name: "Neurologista" },
    { icon: Bone, name: "Ortopedista" },
    { icon: Apple, name: "Nutricionista" },
    { icon: Shield, name: "Infectologista" },
    { icon: Clock, name: "Geriatria" },
    { icon: Activity, name: "Angiologia" },
    { icon: Wind, name: "Pneumologia" },
    { icon: Utensils, name: "Gastrologia" },
    { icon: Brain, name: "Psiquiatra" },
    { icon: Feather, name: "Alergista" },
  ];

  return (
    <section id="specialties" className="py-20 md:py-28 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            Especialidades
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">
            Consulta <span className="text-primary">médica</span> pertinho de você
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tenha acesso a 19 especialidades sem sair de casa.
          </p>
        </div>

        {/* Grid layout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {specialties.map((specialty, index) => (
            <div
              key={index}
              className="bg-[hsl(var(--surface-elevated))] rounded-2xl p-5 text-center shadow-soft border border-border/50 hover:shadow-elevated hover:border-primary/20 transition-all duration-300 group"
            >
              <div className="w-12 h-12 mx-auto mb-3 gradient-primary rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <specialty.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-foreground leading-tight">
                {specialty.name}
              </h3>
              {specialty.available && (
                <span className="inline-block mt-2 text-[10px] font-bold text-primary bg-primary/10 rounded-full px-2 py-0.5">
                  {specialty.available}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Specialties;
