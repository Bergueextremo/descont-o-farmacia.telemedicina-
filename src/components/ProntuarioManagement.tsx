
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProntuarioManagement() {
    const [prontuarios, setProntuarios] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProntuarios();
    }, []);

    const fetchProntuarios = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('partner_prontuarios')
            .select(`
        *,
        partner:users(name)
      `)
            .order('created_at', { ascending: false });

        if (error) {
            console.error(error);
        } else {
            setProntuarios(data || []);
        }
        setLoading(false);
    };

    if (loading) return <div>Carregando prontuários...</div>;

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Prontuários de Clientes</h2>

            <div className="grid gap-4">
                {prontuarios.map((item) => (
                    <Card key={item.id}>
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-lg">{item.client_name}</CardTitle>
                                    <p className="text-sm text-muted-foreground">Parceiro Responsável: {item.partner?.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-green-600">{item.procedure_value}</p>
                                    <p className="text-xs text-muted-foreground">{item.payment_method}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                <div><span className="font-medium">CPF:</span> {item.client_cpf}</div>
                                <div><span className="font-medium">RG:</span> {item.client_rg}</div>
                                <div><span className="font-medium">Telefone:</span> {item.client_phone}</div>
                                <div><span className="font-medium">Nascimento:</span> {item.client_dob ? new Date(item.client_dob).toLocaleDateString() : 'N/A'}</div>
                                <div className="md:col-span-2"><span className="font-medium">Endereço:</span> {item.client_address}, CEP: {item.client_cep}</div>
                                <div className="md:col-span-2 mt-2 bg-gray-50 p-3 rounded">
                                    <span className="font-medium block mb-1 underline">Procedimento:</span>
                                    <p className="whitespace-pre-wrap">{item.procedure_description}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {prontuarios.length === 0 && (
                    <div className="text-center py-10 bg-gray-50 rounded-lg text-muted-foreground border-2 border-dashed">
                        Nenhum prontuário registrado ainda.
                    </div>
                )}
            </div>
        </div>
    );
}
