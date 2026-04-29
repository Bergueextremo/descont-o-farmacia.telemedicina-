import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, ExternalLink, Mail } from "lucide-react";
interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}
const SuccessModal = ({
  isOpen,
  onClose
}: SuccessModalProps) => {
  const handleAccessPlatform = () => {
    window.open('http://medvisiontelemedicina.telesaas.com.br/', '_blank');
  };
  return <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="text-center text-2xl font-bold text-green-600">
          Cadastro Realizado com Sucesso!
        </DialogTitle>
      </DialogHeader>
      <div className="text-center space-y-6 py-4">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
        </div>
        <p className="text-gray-700 text-lg leading-relaxed">
          Seu cadastro foi realizado com sucesso! Enviamos um e-mail com seus dados de acesso (Login e Senha).
          <br /><br />
          Por favor, verifique sua caixa de entrada para acessar a plataforma.
        </p>
        <div className="space-y-3">
          <Button onClick={() => window.open('https://mail.google.com/', '_blank')} variant="outline" className="w-full border-2 border-gray-200 hover:border-red-500 hover:text-red-600 py-4 text-lg font-semibold rounded-lg transition-all duration-300">
            <Mail className="w-5 h-5 mr-2" />
            Abrir Gmail
          </Button>

          <Button onClick={handleAccessPlatform} className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <ExternalLink className="w-5 h-5 mr-2" />
            Acessar Plataforma
          </Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
};
export default SuccessModal;