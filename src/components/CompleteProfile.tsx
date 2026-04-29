
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, CheckCircle, ArrowLeft } from "lucide-react";

const CompleteProfile = () => {
  const [formData, setFormData] = useState({
    cpf: "",
    rg: "",
    address: "",
    city: "",
    state: "",
    zipCode: ""
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Cadastro concluído com sucesso!",
      description: "Seu acesso gratuito foi ativado. Em breve entraremos em contato.",
    });
    setFormData({ cpf: "", rg: "", address: "", city: "", state: "", zipCode: "" });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const goBack = () => {
    window.history.back();
  };

  return (
    <section id="complete-profile" className="py-20 px-4 bg-gradient-to-br from-green-600 to-blue-700 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-2xl">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Falta pouco! Complete seu perfil para ativar o benefício
            </h1>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Para garantir que seu acesso gratuito seja validado corretamente dentro do programa 
              Saúde nas Cidades, precisamos das informações abaixo. Seus dados estão em um ambiente 100% seguro.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-green-600">
                <Shield className="w-6 h-6" />
                <span className="font-medium">Dados criptografados e seguros</span>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">Por que precisamos dessas informações?</h3>
                <p className="text-green-700 text-sm">
                  O programa Saúde nas Cidades é um benefício público que precisa validar 
                  a identidade dos beneficiários conforme as normas governamentais.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="cpf" className="text-gray-700 font-medium">
                  Digite seu CPF:
                </Label>
                <Input
                  id="cpf"
                  name="cpf"
                  type="text"
                  value={formData.cpf}
                  onChange={handleChange}
                  placeholder="000.000.000-00"
                  className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-lg"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rg" className="text-gray-700 font-medium">
                  Digite seu RG:
                </Label>
                <Input
                  id="rg"
                  name="rg"
                  type="text"
                  value={formData.rg}
                  onChange={handleChange}
                  placeholder="00.000.000-0"
                  className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-lg"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-gray-700 font-medium">
                  Endereço Completo:
                </Label>
                <Input
                  id="address"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Rua, número, complemento"
                  className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-gray-700 font-medium">
                    Cidade:
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Sua cidade"
                    className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state" className="text-gray-700 font-medium">
                    Estado:
                  </Label>
                  <Input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="UF"
                    className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="zipCode" className="text-gray-700 font-medium">
                  CEP:
                </Label>
                <Input
                  id="zipCode"
                  name="zipCode"
                  type="text"
                  value={formData.zipCode}
                  onChange={handleChange}
                  placeholder="00000-000"
                  className="h-12 border-2 border-gray-200 focus:border-green-500 rounded-lg"
                  required
                />
              </div>

              <div className="space-y-4">
                <Button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  ATIVAR MEU ACESSO GRATUITO
                </Button>

                <Button 
                  type="button"
                  onClick={goBack}
                  variant="outline"
                  className="w-full border-2 border-gray-300 text-gray-700 py-3 font-medium rounded-lg hover:bg-gray-50"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar para etapa anterior
                </Button>
              </div>

              <p className="text-sm text-gray-500 text-center">
                Seus dados são protegidos conforme a Lei Geral de Proteção de Dados (LGPD).
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompleteProfile;
