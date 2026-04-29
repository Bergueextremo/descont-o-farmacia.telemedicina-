import { Button } from "@/components/ui/button";
import { Clock, Shield } from "lucide-react";

const HeroSection = () => {
  const scrollToRegistration = () => {
    const element = document.getElementById('pre-registration');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative gradient-hero min-h-[85vh] flex items-center px-4 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[hsl(155,50%,30%)] rounded-[100px] blur-[100px] opacity-30" />
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10 py-12 md:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Image */}
          <div className="relative order-2 lg:order-1 flex justify-center">
            <div className="relative w-full max-w-[500px] lg:max-w-none">
              <div className="absolute inset-0 gradient-primary rounded-[2rem] blur-3xl opacity-10 scale-95" />
              <img
                alt="Médico na palma da mão - teleconsulta pelo celular"
                src="/uploads/Saúde Nas Cidades.png"
                className="relative z-10 w-full h-auto object-contain drop-shadow-2xl hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
          </div>

          {/* Text */}
          <div className="space-y-6 md:space-y-8 order-1 lg:order-2 text-center lg:text-left">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[4rem] font-extrabold text-[#113A5D] leading-[1.15] tracking-tight">
                Programa meu Médico na <br />
                <span className="text-primary">Palma da Mão</span>
              </h1>
              <p className="text-base sm:text-xl text-muted-foreground leading-relaxed max-w-lg mx-auto lg:mx-0 font-medium">
                Cuidado de saúde de alta qualidade, de qualquer lugar, a qualquer hora.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Button
                onClick={scrollToRegistration}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-7 text-lg font-bold rounded-2xl shadow-elevated transition-all duration-300 hover:scale-[1.02] w-full sm:w-auto"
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

export default HeroSection;
