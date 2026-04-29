import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const Advantages = () => {
    const openWhatsApp = () => {
        const message = encodeURIComponent(
            "Olá! Gostaria de aproveitar as vantagens da Previnna-se Online e saber mais."
        );
        window.open(`https://wa.me/556196815045?text=${message}`, "_blank");
    };

    const advantagesList = [
        {
            title: "Especialidades Médicas",
            description: "Acesso a diversas especialidades médicas diretamente pelo seu celular.",
            colSpan: "md:col-span-2",
        },
        {
            title: "Exames Laboratoriais",
            description: "Solicitação e acompanhamento de exames laboratoriais de forma prática.",
            colSpan: "md:col-span-1",
        },
        {
            title: "Medicina do Trabalho",
            description: "Soluções completas para a saúde ocupacional da sua empresa.",
            colSpan: "md:col-span-1",
        },
        {
            title: "Consultas Ilimitadas",
            description: "Atendimento médico 24h sem limites de uso para você e sua família.",
            colSpan: "md:col-span-2",
        },
    ];

    return (
        <section className="py-20 md:py-24 px-4 bg-background">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Side: Main Highlight Card */}
                <div className="lg:col-span-5 relative bg-[hsl(155,50%,15%)] rounded-[2.5rem] p-10 flex flex-col justify-center overflow-hidden min-h-[450px]">
                    <div className="relative z-10">
                        <h2 className="text-3xl lg:text-[2.5rem] font-extrabold text-white leading-[1.15] mb-8">
                            Tenha acesso não só a especialistas como também a exames e muito mais!
                        </h2>
                        <Button
                            onClick={openWhatsApp}
                            className="mt-4 bg-[#84CC16] hover:bg-[#84CC16]/90 text-white px-8 py-6 text-base font-bold rounded-2xl shadow-lg transition-all duration-300 w-full sm:w-auto"
                        >
                            QUERO MEU VOUCHER
                        </Button>
                    </div>
                </div>

                {/* Right Side: Features Grid */}
                <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {advantagesList.map((adv, idx) => (
                        <div
                            key={idx}
                            className={`bg-[hsl(155,50%,15%)] rounded-[2rem] p-8 flex flex-col justify-center shadow-md border border-transparent hover:border-[#84CC16]/30 transition-all ${adv.colSpan}`}
                        >
                            <CheckCircle2 className="w-8 h-8 text-[#84CC16] mb-4" strokeWidth={2.5} />
                            <h3 className="text-xl font-bold text-white mb-2">{adv.title}</h3>
                            <p className="text-sm font-medium text-white/70 leading-relaxed">
                                {adv.description}
                            </p>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
};

export default Advantages;
