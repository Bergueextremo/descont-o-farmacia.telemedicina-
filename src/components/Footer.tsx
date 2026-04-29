import { Phone, Mail, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[hsl(155,50%,15%)] text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-10 mb-10">
          <div>
            <img src="/uploads/SEST SENAT LOGO .png" alt="SEST SENAT" className="h-16 mb-4 brightness-0 invert" />
            <p className="text-background/60 text-sm leading-relaxed">
              Conectando você aos melhores profissionais de saúde através da telemedicina. Uma iniciativa Medic Vision Saúde.
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-4">Navegação</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-background/60 hover:text-primary transition-colors">Home</a></li>
              <li><a href="#benefits" className="text-background/60 hover:text-primary transition-colors">Benefícios</a></li>
              <li><a href="#specialties" className="text-background/60 hover:text-primary transition-colors">Especialidades</a></li>
              <li><a href="#pricing" className="text-background/60 hover:text-primary transition-colors">Planos</a></li>
              <li className="pt-2">
                <a
                  href="https://wa.me/5562999965045?text=Ol%C3%A1%21%20Gostaria%20de%20saber%20mais%20sobre%20como%20trabalhar%20com%20voc%C3%AAs."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-white font-bold transition-colors inline-block"
                >
                  TRABALHE CONOSCO
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">Contato</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-background/60">(62) 99996-5045</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-background/60">medicvision@medicvision.com</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-background/60">Brasília, DF</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-background/10 pt-8">
          <p className="text-center text-background/40 text-sm">
            © 2026 Saúde nas Cidades — Medic Vision Saúde. Todos os direitos reservados.
          </p>
          <p className="text-center text-background/30 mt-2 text-xs">
            Desenvolvido por <a href="https://arcabergue.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-primary underline transition-colors">Arca Bergue</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
