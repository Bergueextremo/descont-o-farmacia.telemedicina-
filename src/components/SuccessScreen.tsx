import { Button } from "@/components/ui/button";
import { CheckCircle, ExternalLink } from "lucide-react";

interface SuccessScreenProps {
  userName?: string;
}

const SuccessScreen = ({ userName }: SuccessScreenProps) => {
  const handleAccessPlatform = () => {
    window.open('https://clubecerto.com.br/sistema/', '_blank');
  };

  return (
    <div className="text-center space-y-8 p-8">
      {/* Ícone de sucesso */}
      <div className="flex justify-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
      </div>

      {/* Título */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Acesso Liberado com Sucesso!
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          {userName ? `Olá ${userName}! ` : ''}
          Seu cadastro foi realizado e seu acesso de 30 dias gratuitos à nossa plataforma de telemedicina já está ativo.
        </p>
      </div>

      {/* Informações adicionais */}
      <div className="bg-blue-50 rounded-lg p-6 max-w-md mx-auto">
        <h3 className="font-semibold text-blue-900 mb-2">O que você pode fazer agora:</h3>
        <ul className="text-sm text-blue-800 space-y-1 text-left">
          <li>• Agendar consultas médicas online</li>
          <li>• Falar com médicos especialistas</li>
          <li>• Receber prescrições digitais</li>
          <li>• Acessar seu histórico médico</li>
        </ul>
      </div>

      {/* Botão de acesso */}
      <div>
        <Button 
          onClick={handleAccessPlatform}
          className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        >
          <ExternalLink className="w-5 h-5 mr-2" />
          Acessar Plataforma Agora
        </Button>
      </div>

      {/* Informações de segurança */}
      <div className="text-sm text-gray-500 max-w-md mx-auto">
        <p>
          Suas informações estão seguras e protegidas conforme a LGPD. 
          Você receberá um email com suas credenciais de acesso.
        </p>
      </div>
    </div>
  );
};

export default SuccessScreen; 