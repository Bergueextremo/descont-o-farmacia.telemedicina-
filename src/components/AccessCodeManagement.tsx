import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AccessCode {
  code: string;
  expiration_date: string;
  is_active: boolean;
  description: string;
}

export default function AccessCodeManagement() {
  const [codes, setCodes] = useState<AccessCode[]>([]);
  const [newCode, setNewCode] = useState("");
  const [expiration, setExpiration] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchCodes(); }, []);

  async function fetchCodes() {
    setLoading(true);
    const { data } = await supabase.from("access_codes").select("*").order("expiration_date", { ascending: false });
    setCodes(data || []);
    setLoading(false);
  }

  async function addCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.from("access_codes").insert({
      code: newCode,
      expiration_date: expiration,
      description,
      is_active: true,
    });
    setNewCode("");
    setExpiration("");
    setDescription("");
    setLoading(false);
    fetchCodes();
  }

  async function toggleActive(code: string, isActive: boolean) {
    await supabase.from("access_codes").update({ is_active: !isActive }).eq("code", code);
    fetchCodes();
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Gerenciar Códigos de Acesso</h2>
      <form onSubmit={addCode} className="flex gap-2 mb-6 flex-wrap">
        <Input placeholder="Novo código" value={newCode} onChange={e => setNewCode(e.target.value)} required />
        <Input type="date" value={expiration} onChange={e => setExpiration(e.target.value)} required />
        <Input placeholder="Descrição (opcional)" value={description} onChange={e => setDescription(e.target.value)} />
        <Button type="submit" disabled={loading}>Adicionar</Button>
      </form>
      <table className="w-full border">
        <thead>
          <tr>
            <th className="p-2 border">Código</th>
            <th className="p-2 border">Validade</th>
            <th className="p-2 border">Descrição</th>
            <th className="p-2 border">Ativo?</th>
            <th className="p-2 border">Ação</th>
          </tr>
        </thead>
        <tbody>
          {codes.map(code => (
            <tr key={code.code}>
              <td className="p-2 border">{code.code}</td>
              <td className="p-2 border">{new Date(code.expiration_date).toLocaleDateString()}</td>
              <td className="p-2 border">{code.description}</td>
              <td className="p-2 border">{code.is_active ? "Sim" : "Não"}</td>
              <td className="p-2 border">
                <Button
                  variant={code.is_active ? "destructive" : "default"}
                  onClick={() => toggleActive(code.code, code.is_active)}
                >
                  {code.is_active ? "Desativar" : "Ativar"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
} 