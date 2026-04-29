import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

const ProjetoMaisVisao = () => {
  const whatsappNumber = "556196815045";
  const message = encodeURIComponent(
    "Olá! Gostaria de retirar meu voucher do Projeto Mais Visão."
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

  return (
    <section className="py-16 px-4 bg-background">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10">
        {/* Image - Left */}
        <div className="flex-1 flex justify-center lg:justify-start">
          <img
            src="/uploads/image 33.png"
            alt="Pessoa feliz apontando para o Projeto Mais Visão"
            className="max-h-[400px] object-contain rounded-3xl shadow-soft"
          />
        </div>

        {/* Text Content - Right */}
        <div className="flex-1 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 rounded-full px-4 py-2 text-sm font-semibold">
            <Eye className="w-5 h-5" />
            Projeto Enxerga Brasília
          </div>
          <h2 className="text-3xl lg:text-5xl font-extrabold leading-tight text-foreground">
            Exame de vista completo + armação
          </h2>
          <div className="space-y-2">
            <p className="text-xl font-medium text-muted-foreground">
              Investimento apenas nas lentes.
            </p>
            <p className="text-lg text-muted-foreground">
              Retire seu voucher e visite uma de nossas unidades!
            </p>
          </div>
          <Button
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white font-bold text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 gap-2"
            onClick={() => window.open(whatsappUrl, "_blank")}
          >
            🎟️ RETIRAR VOUCHER
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ProjetoMaisVisao;
