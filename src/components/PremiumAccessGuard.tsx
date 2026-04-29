import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function PremiumAccessGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    async function checkStatus() {
      const { data: user } = await supabase.auth.getUser();
      if (user && user.user && user.user.email) {
        const { data } = await supabase.from("users").select("status").eq("email", user.user.email).single();
        if (data && data.status === "inactive") {
          setShowPopup(true);
        }
        setStatus(data?.status || null);
      }
    }
    checkStatus();
  }, []);

  if (showPopup) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-sm text-center">
          <h2 className="text-xl font-bold mb-4">Seu período de teste acabou!</h2>
          <p className="mb-6">Assine agora por <span className="font-bold text-green-600">R$ 49,00</span> e continue tendo acesso aos recursos premium.</p>
          <button className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition">Assinar Agora</button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
} 