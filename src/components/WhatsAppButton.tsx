
import { MessageCircle } from "lucide-react";
import { Button } from "./ui/button";

export default function WhatsAppButton() {
    const phoneNumber = "556196815045";
    const message = encodeURIComponent("Olá, gostaria de tirar uma dúvida sobre o credenciamento de parceiros.");
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

    return (
        <Button
            variant="outline"
            size="lg"
            className="fixed bottom-6 right-6 rounded-full shadow-lg bg-green-500 hover:bg-green-600 text-white border-none gap-2 z-50 animate-bounce hover:animate-none"
            onClick={() => window.open(whatsappUrl, "_blank")}
        >
            <MessageCircle size={24} />
            <span>Suporte via WhatsApp</span>
        </Button>
    );
}
