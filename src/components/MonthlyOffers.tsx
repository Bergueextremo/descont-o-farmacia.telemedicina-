import { Button } from "./ui/button";
import { MessageSquare } from "lucide-react";

const MonthlyOffers = () => {
  const products = [
    {
      id: 1,
      name: "Whey 100% Pure Max Titanium (900g)",
      image: "/uploads/whey-max-titanium-100.webp",
      whatsappMessage: "Olá! Gostaria de saber mais sobre a oferta do Whey 100% Pure Max Titanium.",
    },
    {
      id: 2,
      name: "Tadalafila 5mg - 30 Comprimidos (Eurofarma)",
      image: "/uploads/tadalafila-5mg.webp",
      whatsappMessage: "Olá! Gostaria de saber mais sobre a oferta da Tadalafila 5mg Eurofarma.",
    },
    {
      id: 3,
      name: "Kit 3 Glifage XR 500mg - 30 Comprimidos (Merck)",
      image: "/uploads/kit-glifage-xr-500mg.webp",
      whatsappMessage: "Olá! Gostaria de saber mais sobre a oferta do Kit 3 Glifage XR 500mg.",
    },
    {
      id: 4,
      name: "Kit 3 Losartana Potássica 50mg - 30 Comprimidos (Teuto)",
      image: "/uploads/kit-losartana-50mg.webp",
      whatsappMessage: "Olá! Gostaria de saber mais sobre a oferta do Kit 3 Losartana Potássica 50mg.",
    },
  ];

  const handleWhatsAppClick = (message: string) => {
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/5561998702565?text=${encodedMessage}`, "_blank");
  };

  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-[#003B21] mb-4 tracking-tight">
            Ofertas do Mês
          </h2>
          <div className="w-24 h-1.5 bg-primary mx-auto rounded-full"></div>
          <p className="mt-6 text-gray-600 max-w-2xl mx-auto text-lg">
            Confira nossas promoções exclusivas e garanta os melhores preços em produtos selecionados.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product) => (
            <div
              key={product.id}
              className="group bg-white rounded-[2rem] border border-gray-100 shadow-xl hover:shadow-2xl hover:border-primary/20 transition-all duration-500 overflow-hidden flex flex-col h-full"
            >
              <div className="aspect-square overflow-hidden bg-gray-50 flex items-center justify-center p-8 group-hover:bg-white transition-colors duration-500">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              
              <div className="p-8 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-[#003B21] mb-6 line-clamp-2 leading-tight group-hover:text-primary transition-colors duration-300">
                  {product.name}
                </h3>
                
                <div className="mt-auto">
                  <Button
                    onClick={() => handleWhatsAppClick(product.whatsappMessage)}
                    className="w-full py-7 rounded-2xl text-lg font-bold shadow-lg hover:shadow-xl transition-all duration-300 gap-2 bg-primary hover:bg-primary/90 text-white"
                  >
                    <MessageSquare className="w-6 h-6" />
                    Obter Oferta
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MonthlyOffers;
