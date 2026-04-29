
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Trash2, UserPlus, FileBarChart, Eye, EyeOff } from "lucide-react";

export default function SellerManagement() {
    const [sellers, setSellers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { toast } = useToast();

    const [formData, setFormData] = useState({
        name: "",
        cpf: "",
        password: "",
        seller_code: ""
    });

    useEffect(() => {
        fetchSellers();
    }, []);

    const fetchSellers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase.functions.invoke('admin-actions', {
                body: { action: 'list_sellers' }
            });

            console.log('Resposta list_sellers:', { data, error });

            if (error) throw error;

            // Tratamento robusto para caso o dado venha como string
            const result = typeof data === 'string' ? JSON.parse(data) : data;

            if (result && result.success) {
                setSellers(result.sellers || []);
            }
        } catch (error: any) {
            console.error('Error fetching sellers:', error);
            toast({
                variant: "destructive",
                title: "Erro ao buscar vendedores",
                description: error.message
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSeller = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { data, error } = await supabase.functions.invoke('admin-actions', {
                body: { action: 'create_seller', payload: formData }
            });

            console.log('Resposta create_seller:', { data, error });

            if (error) throw error;

            const result = typeof data === 'string' ? JSON.parse(data) : data;

            if (result && result.success) {
                toast({
                    title: "Sucesso!",
                    description: "Vendedor criado com sucesso.",
                });
                setFormData({ name: "", cpf: "", password: "", seller_code: "" });
                fetchSellers();
            } else {
                throw new Error(result?.error || "Erro desconhecido");
            }
        } catch (error: any) {
            console.error('Error creating seller:', error);

            let errorMessage = error.message || "Erro desconhecido";

            // Se for um erro do Functions do Supabase, o corpo da resposta está no context
            if (error.context) {
                try {
                    const response = error.context;
                    // Tentar ler o corpo da resposta se for um erro de status 4xx/5xx
                    if (response.json) {
                        const errorData = typeof response.json === 'function' ? await response.json() : response.json;
                        if (errorData && errorData.error) {
                            errorMessage = errorData.error;
                        } else if (errorData && typeof errorData === 'object') {
                            errorMessage = JSON.stringify(errorData);
                        }
                    }
                } catch (e) {
                    console.error("Erro ao tentar extrair mensagem detalhada:", e);
                }
            }

            // Caso o erro tenha vindo no "data" mas com sucesso falso (raro mas possível)
            if (errorMessage === "Edge Function returned a non-2xx status code" && error.details) {
                errorMessage = `Erro do Servidor: ${error.details}`;
            }

            toast({
                variant: "destructive",
                title: "Erro ao criar vendedor",
                description: errorMessage
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteSeller = async (id: string) => {
        if (!confirm("Tem certeza que deseja excluir este vendedor? O acesso dele será removido.")) return;

        try {
            const { data, error } = await supabase.functions.invoke('admin-actions', {
                body: { action: 'delete_seller', payload: { id } }
            });

            if (error) throw error;

            if (data.success) {
                toast({
                    title: "Excluído",
                    description: "Vendedor removido com sucesso.",
                });
                fetchSellers();
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Erro ao excluir",
                description: error.message
            });
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Gestão de Vendedores</h2>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchSellers()}
                        className="flex items-center gap-1"
                    >
                        Atualizar Lista
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                            const { data } = await supabase.functions.invoke('admin-actions', { body: { action: 'get_diagnostics' } });
                            console.log('DIAGNÓSTICO DO SERVIDOR:', typeof data === 'string' ? JSON.parse(data) : data);
                            alert('Diagnóstico impresso no console (F12)');
                        }}
                        className="text-xs text-muted-foreground"
                    >
                        Diagnóstico (Console)
                    </Button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg border shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-green-600" /> Novo Vendedor
                </h3>
                <form onSubmit={handleCreateSeller} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome Completo</Label>
                        <Input
                            id="name"
                            placeholder="Nome do vendedor"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="cpf">CPF (Somente números)</Label>
                        <Input
                            id="cpf"
                            placeholder="00000000000"
                            value={formData.cpf}
                            onChange={(e) => setFormData({ ...formData, cpf: e.target.value.replace(/\D/g, '') })}
                            maxLength={11}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Senha de Acesso</Label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Min 6 caracteres"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="seller_code">Código de Venda</Label>
                        <Input
                            id="seller_code"
                            placeholder="Ex: VEND-JOAO"
                            value={formData.seller_code}
                            onChange={(e) => setFormData({ ...formData, seller_code: e.target.value.toUpperCase() })}
                            required
                        />
                    </div>
                    <Button type="submit" className="bg-green-600 hover:bg-green-700 w-full" disabled={submitting}>
                        {submitting ? "Criando..." : "Cadastrar Vendedor"}
                    </Button>
                </form>
            </div>

            <div className="border rounded-md bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Vendedor</TableHead>
                            <TableHead>CPF</TableHead>
                            <TableHead>Código Ativo</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">Carregando...</TableCell>
                            </TableRow>
                        ) : sellers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nenhum vendedor cadastrado.</TableCell>
                            </TableRow>
                        ) : (
                            sellers.map((seller) => (
                                <TableRow key={seller.id}>
                                    <TableCell className="font-medium">{seller.name}</TableCell>
                                    <TableCell>{seller.cpf}</TableCell>
                                    <TableCell>
                                        <code className="bg-gray-100 px-2 py-1 rounded text-xs font-bold">
                                            {seller.access_codes && seller.access_codes.length > 0
                                                ? seller.access_codes[0].code
                                                : "Sem código"}
                                        </code>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${seller.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {seller.status === 'active' ? 'Ativo' : 'Inativo'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                title="Ver Relatório"
                                                onClick={() => toast({ title: "Em breve", description: "Relatório detalhado em desenvolvimento." })}
                                            >
                                                <FileBarChart className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => handleDeleteSeller(seller.id)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div >
    );
}
