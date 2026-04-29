import React, { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Phone, CheckCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { GoogleGenerativeAI } from "@google/generative-ai";

// --- Configurações ---
const WHATSAPP_NUMBER = "5562999965045";
const AVATAR_URL = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100&h=100";
const BG_PATTERN = "https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png";

// Persona
const SYSTEM_INSTRUCTION = `
ATUE COMO: Dra. Sofia, Consultora de Saúde do projeto Saúde nas Cidades (Medic Vision).
CONTEXTO: Você está em um chat no site do projeto que oferece telemedicina gratuita e rápida.

REGRAS DE OURO (UX):
1. SEJA CONCISA: Máximo de 150 caracteres por balão.
2. DIVIDA A FALA: Use "|||" para quebrar em múltiplas mensagens.
3. FOCO NO SERVIÇO: Explique que temos médicos 24h, consultas em 10 min e é gratuito/acessível.
4. CALL TO ACTION: Incentive o cadastro no site ou tirar dúvidas no WhatsApp.
5. TOM DE VOZ: Empática, profissional, acolhedora e ágil.

Se perguntarem como funciona: "É simples! ||| Você se cadastra no site e já pode falar com um médico por vídeo. ||| Atendimento em menos de 10 minutos!"
Se perguntarem preço: "O projeto Saúde nas Cidades foca em acessibilidade. ||| Temos opções gratuitas e planos acessíveis. ||| Vamos falar no WhatsApp para eu te explicar melhor?"
`;

const QUICK_REPLIES = [
  "🩺 Como funciona a consulta?",
  "📝 Quero me cadastrar agora",
  "💰 É realmente gratuito?",
  "👨‍⚕️ Quais são as especialidades?"
];

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  isLastInSequence?: boolean;
}

const WhatsAppChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Olá! Sou a Dra. Sofia, do projeto Saúde nas Cidades. ✨ Como posso ajudar a cuidar da sua saúde hoje?",
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isLastInSequence: true
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationTyping, setNotificationTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    const timerStart = setTimeout(() => {
      setShowNotification(true);
      setNotificationTyping(true);
      const timerTyping = setTimeout(() => setNotificationTyping(false), 2000);
      return () => clearTimeout(timerTyping);
    }, 4000);
    return () => clearTimeout(timerStart);
  }, []);

  const addMessagesWithDelay = async (textParts: string[]) => {
    for (let i = 0; i < textParts.length; i++) {
      const part = textParts[i].trim();
      if (!part) continue;

      setIsTyping(true);
      const delay = Math.min(1500, Math.max(800, part.length * 20));
      await new Promise(resolve => setTimeout(resolve, delay));
      setIsTyping(false);

      setMessages(prev => {
        const updatedPrev = prev.map(m => ({ ...m, isLastInSequence: false }));
        return [...updatedPrev, {
          id: Date.now().toString() + Math.random(),
          text: part,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isLastInSequence: true
        }];
      });
    }
  };

  const getFallbackResponse = (text: string) => {
    const t = text.toLowerCase();
    if (t.includes("preço") || t.includes("valor") || t.includes("grátis") || t.includes("pagar")) {
      return "O projeto Saúde nas Cidades busca democratizar a saúde. 🏥|||Temos consultas gratuitas dependendo da sua região.|||Quer que eu verifique para você no WhatsApp?";
    }
    if (t.includes("como funciona") || t.includes("atendimento") || t.includes("consulta")) {
      return "É tudo online! 💻|||Você fala com um clínico geral em até 10 minutos.|||Podemos fazer seu cadastro agora?";
    }
    if (t.includes("especialidade") || t.includes("médico") || t.includes("exame")) {
      return "Temos clínico geral e diversas especialidades via telemedicina. 👨‍⚕️|||Me chama no WhatsApp que te mando a lista completa?";
    }
    return "Que excelente iniciativa cuidar da sua saúde! 🍃|||A melhor forma de te orientar agora é pelo WhatsApp.|||Posso te enviar o link de acesso por lá?";
  };

  const handleSendMessage = async (overrideText?: string) => {
    const textToSend = overrideText || inputMessage;
    if (!textToSend.trim()) return;

    setShowQuickReplies(false);

    const userMsg: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage("");
    setIsTyping(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

      if (!apiKey) {
        throw new Error("API Key missing");
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        systemInstruction: SYSTEM_INSTRUCTION
      });

      const chat = model.startChat({
        history: messages.map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }],
        })),
      });

      const result = await chat.sendMessage(textToSend);
      const aiResponseText = result.response.text();

      if (!aiResponseText) throw new Error("Empty response");

      const parts = aiResponseText.split('|||');
      await addMessagesWithDelay(parts);

    } catch (error) {
      console.warn("AI Mode Unavailable, switching to Fallback.", error);
      await new Promise(r => setTimeout(r, 1500));
      setIsTyping(false);

      const fallbackText = getFallbackResponse(textToSend);
      const parts = fallbackText.split('|||');
      await addMessagesWithDelay(parts);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const continueOnWhatsApp = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.sender === 'user');
    const context = lastUserMsg ? `Dúvida no chat: "${lastUserMsg.text}"` : "Vim pelo Chat do site Saúde nas Cidades.";
    const text = `Olá! ${context}\nQuero saber mais sobre o atendimento médico online.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <>
      <AnimatePresence>
        {showNotification && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 cursor-pointer hidden md:block"
            onClick={() => { setIsOpen(true); setShowNotification(false); }}
          >
            <div className="bg-[#202c33] border border-gray-700 rounded-lg shadow-xl p-3 max-w-xs relative hover:bg-[#2a3942] transition-colors">
              <div className="absolute -bottom-2 right-6 w-4 h-4 bg-[#202c33] border-r border-b border-gray-700 rotate-45 transform"></div>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border border-green-500">
                  <img src={AVATAR_URL} alt="Dra. Sofia" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Dra. Sofia</h4>
                  {notificationTyping ? (
                    <span className="text-xs text-[#00a884]">digitando...</span>
                  ) : (
                    <p className="text-xs text-gray-300">Olá! Como posso ajudar hoje? 🩺</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isOpen && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="fixed bottom-6 right-6 z-[60]">
            <button onClick={() => { setIsOpen(true); setShowNotification(false); }} className="w-16 h-16 rounded-full bg-[#25D366] hover:bg-[#128C7E] shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 relative">
              <MessageCircle className="w-8 h-8 text-white" />
              <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-[#25D366] flex items-center justify-center text-[10px] text-white font-bold animate-pulse">1</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-[60] w-[95vw] sm:w-[380px] h-[600px] max-h-[85vh] flex flex-col font-sans shadow-2xl rounded-xl overflow-hidden bg-[#efeae2]"
          >
            <div className="bg-[#202c33] p-3 flex justify-between items-center z-20 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-green-500">
                  <img src={AVATAR_URL} alt="Dra. Sofia" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col">
                  <h3 className="font-semibold text-white text-sm">Dra. Sofia</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <p className="text-xs text-green-400 font-medium">Online Agora</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors p-2">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 relative scrollbar-hide" style={{ backgroundImage: `url(${BG_PATTERN})`, backgroundColor: '#efeae2', backgroundRepeat: 'repeat', backgroundSize: '400px' }}>
              <div className="relative z-10 flex flex-col space-y-2">
                <div className="flex justify-center mb-4">
                  <span className="bg-[#f0f2f5] text-[#54656f] text-[10px] px-3 py-1.5 rounded-lg text-center shadow-sm max-w-[90%] leading-tight font-medium">
                    As mensagens são protegidas para sua segurança.
                  </span>
                </div>

                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-lg p-2 px-3 text-sm shadow-sm relative break-words ${msg.sender === 'user' ? 'bg-[#d9fdd3] text-[#111b21] rounded-tr-none' : 'bg-white text-[#111b21] rounded-tl-none'}`}>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      {msg.sender === 'ai' && msg.isLastInSequence && !isTyping && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <button onClick={continueOnWhatsApp} className="w-full flex items-center justify-center gap-2 text-[#00a884] font-medium text-xs hover:bg-gray-50 py-1.5 rounded transition-colors">
                            <Phone size={14} /> Falar no WhatsApp
                          </button>
                        </div>
                      )}
                      <div className="flex justify-end items-center gap-1 mt-1">
                        <span className="text-[10px] text-gray-500">{msg.timestamp}</span>
                        {msg.sender === 'user' && (<CheckCheck size={14} className="text-[#53bdeb]" />)}
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white rounded-lg rounded-tl-none p-3 h-10 flex items-center gap-1 shadow-sm">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="bg-[#f0f2f5] p-2 z-20 border-t border-gray-200">
              {showQuickReplies && !isTyping && (
                <div className="mb-2 px-1 animate-fade-in-up">
                  <div className="flex justify-between items-center px-1 mb-1.5">
                    <p className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">Dúvidas Frequentes</p>
                    <button onClick={() => setShowQuickReplies(false)} className="text-gray-400 hover:text-gray-600 p-0.5 rounded-full hover:bg-gray-200 transition-colors"><X size={12} /></button>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {QUICK_REPLIES.map((reply, idx) => (
                      <button key={idx} onClick={() => handleSendMessage(reply)} className="w-full text-left bg-white text-[#111b21] text-xs font-medium py-2 px-3 rounded-md border border-gray-200 hover:bg-[#00a884] hover:text-white hover:border-[#00a884] transition-all shadow-sm flex items-center justify-between group">
                        <span className="truncate">{reply}</span>
                        <Send size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-end gap-2">
                <div className="flex-1 bg-white rounded-2xl flex items-center px-4 py-2 border border-white focus-within:border-gray-300 transition-colors shadow-sm">
                  <textarea value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} onKeyDown={handleKeyPress} placeholder="Digite sua mensagem..." className="w-full bg-transparent text-[#111b21] text-sm focus:outline-none resize-none max-h-[80px] py-1 scrollbar-hide placeholder-gray-500" rows={1} />
                </div>
                <button onClick={() => handleSendMessage()} disabled={!inputMessage.trim() || isTyping} className="p-3 bg-[#00a884] text-white rounded-full hover:bg-[#008f6f] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex-shrink-0 flex items-center justify-center"><Send size={18} /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default WhatsAppChat;
