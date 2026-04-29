
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Check, X, FileText } from "lucide-react";

export default function PartnerManagement() {
    const [partners, setPartners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchPartners();
    }, []);

    const fetchPartners = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('profile_type', 'partner')
            .order('clube_certo_registered_at', { ascending: false });

        if (error) {
            console.error(error);
        } else {
            setPartners(data || []);
        }
        setLoading(false);
    };

    const updateStatus = async (userId: string, status: string) => {
        const { error } = await supabase
            .from('users')
            .update({ approval_status: status })
            .eq('id', userId);

        if (error) {
            toast({
                variant: "destructive",
                title: "Erro ao atualizar",
                description: error.message
            });
        } else {
            toast({
                title: "Status atualizado!",
                description: `O parceiro foi ${status === 'approved' ? 'aprovado' : 'rejeitado'}.`
            });
            fetchPartners();
        }
    };

    if (loading) return <div>Carregando parceiros...</div>;

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Gestão de Parceiros</h2>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nome</TableHead>
                            <TableHead>CPF/RG</TableHead>
                            <TableHead>Email/Telefone</TableHead>
                            <TableHead>Contrato</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {partners.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    Nenhum parceiro encontrado.
                                </TableCell>
                            </TableRow>
                        ) : (
                            partners.map((partner) => (
                                <TableRow key={partner.id}>
                                    <TableCell>
                                        <div className="font-medium">{partner.name}</div>
                                        <div className="text-xs text-muted-foreground">Cadastrado em: {new Date(partner.clube_certo_registered_at).toLocaleDateString()}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div>CPF: {partner.cpf}</div>
                                        <div className="text-xs">RG: {partner.rg || 'N/A'}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div>{partner.email}</div>
                                        <div className="text-xs">{partner.phone || 'N/A'}</div>
                                    </TableCell>
                                    <TableCell>
                                        {partner.contract_url ? (
                                            <Button
                                                variant="link"
                                                className="p-0 text-blue-600 flex items-center gap-1 h-auto"
                                                onClick={() => window.open(partner.contract_url, '_blank')}
                                            >
                                                <FileText className="w-4 h-4" /> Ver PDF
                                            </Button>
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">Não enviado</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${partner.approval_status === 'approved' ? 'bg-green-100 text-green-700' :
                                            partner.approval_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {partner.approval_status === 'approved' ? 'Aprovado' :
                                                partner.approval_status === 'pending' ? 'Pendente' : 'Rejeitado'}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            {partner.approval_status !== 'approved' && (
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => updateStatus(partner.id, 'approved')}>
                                                    <Check className="w-4 h-4 mr-1" /> Aprovar
                                                </Button>
                                            )}
                                            {partner.approval_status !== 'rejected' && (
                                                <Button size="sm" variant="destructive" onClick={() => updateStatus(partner.id, 'rejected')}>
                                                    <X className="w-4 h-4 mr-1" /> Rejeitar
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
