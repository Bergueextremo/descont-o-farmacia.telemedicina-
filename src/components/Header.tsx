import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  const scrollToRegistration = () => {
    const element = document.getElementById('pre-registration');
    element?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  const handleLogin = () => {
    window.open('https://medvisiontelemedicina.telesaas.com.br', '_blank');
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-background/80 backdrop-blur-lg border-b border-border/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <div className="flex-shrink-0">
            <img
              alt="SEST SENAT"
              src="/uploads/SEST SENAT LOGO .png"
              className="h-12 lg:h-20 object-scale-down"
            />
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('benefits')} className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              Benefícios
            </button>
            <button onClick={() => scrollToSection('specialties')} className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              Especialidades
            </button>
            <button onClick={() => scrollToSection('pricing')} className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              Planos
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
              Como Funciona
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button onClick={handleLogin} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2">
              Entrar
            </button>
            <Button
              onClick={scrollToRegistration}
              className="bg-primary text-primary-foreground px-6 py-2 text-sm font-bold rounded-xl shadow-soft hover:opacity-90 transition-all font-bold"
            >
              VOUCHER GRÁTIS
            </Button>
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-foreground"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 space-y-3">
            <button onClick={() => scrollToSection('benefits')} className="block w-full text-left text-muted-foreground hover:text-foreground text-sm font-medium py-2">Benefícios</button>
            <button onClick={() => scrollToSection('specialties')} className="block w-full text-left text-muted-foreground hover:text-foreground text-sm font-medium py-2">Especialidades</button>
            <button onClick={() => scrollToSection('pricing')} className="block w-full text-left text-muted-foreground hover:text-foreground text-sm font-medium py-2">Planos</button>
            <button onClick={() => scrollToSection('how-it-works')} className="block w-full text-left text-muted-foreground hover:text-foreground text-sm font-medium py-2">Como Funciona</button>
            <button onClick={handleLogin} className="block w-full text-left text-muted-foreground hover:text-foreground text-sm font-medium py-2">Entrar</button>
            <button onClick={() => navigate("/parceiro/cadastro")} className="block w-full text-left text-muted-foreground hover:text-foreground text-sm font-medium py-2">Seja Parceiro</button>
            <Button onClick={scrollToRegistration} className="gradient-primary text-primary-foreground w-full py-3 text-sm font-bold rounded-xl">
              CADASTRE-SE
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
