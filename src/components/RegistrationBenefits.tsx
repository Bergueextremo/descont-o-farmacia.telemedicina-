
import { Shield, Clock, Check } from "lucide-react";

const RegistrationBenefits = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 text-[#84CC16]">
        <Shield className="w-6 h-6" />
        <span className="font-medium text-white">Ambiente 100% seguro</span>
      </div>
      <div className="flex items-center gap-3 text-[#84CC16]">
        <Clock className="w-6 h-6" />
        <span className="font-medium text-white">Processo rápido em 2 minutos</span>
      </div>

    </div>
  );
};

export default RegistrationBenefits;
