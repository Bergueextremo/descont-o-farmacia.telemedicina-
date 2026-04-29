import RegistrationBenefits from "./RegistrationBenefits";
import RegistrationForm from "./RegistrationForm";

const PreRegistration = () => {
  return (
    <section id="pre-registration" className="py-20 md:py-28 px-4 bg-white relative overflow-hidden">
      {/* Subtle background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="bg-[hsl(155,50%,15%)] rounded-3xl p-8 lg:p-12 shadow-elevated">
          <div className="text-center mb-10">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-3">
              Comece a cuidar da sua saúde hoje
            </h2>
            <p className="text-white/80 max-w-xl mx-auto">
              Cadastre-se e tenha acesso imediato a médicos e especialistas. É rápido e gratuito.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 items-start">
            <RegistrationBenefits />
            <RegistrationForm />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreRegistration;
