
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function PartnerDashboard() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        client_name: "",
        client_rg: "",
        client_cpf: "",
        client_dob: "",
        client_phone: "",
        client_address: "",
        client_cep: "",
        procedure_description: "",
        procedure_value: "",
        payment_method: ""
    });

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            navigate("/parceiro/login");
            return;
        }

        const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single();

        if (!profile || (profile.profile_type !== 'partner' && profile.profile_type !== 'admin')) {
            navigate("/");
            return;
        }

        if (profile.approval_status !== 'approved') {
            navigate("/parceiro/login");
            return;
        }

        setUser(profile);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from('partner_prontuarios')
                .insert([
                    {
                        partner_id: user.id,
                        ...formData
                    }
                ]);

            if (error) throw error;

            toast({
                title: "Prontuário enviado!",
                description: "Os dados do cliente foram salvos com sucesso.",
            });

            setFormData({
                client_name: "",
                client_rg: "",
                client_cpf: "",
                client_dob: "",
                client_phone: "",
                client_address: "",
                client_cep: "",
                procedure_description: "",
                procedure_value: "",
                payment_method: ""
            });

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Erro ao salvar",
                description: error.message || "Ocorreu um erro ao tentar salvar o prontuário.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate("/");
    };

    if (!user) return <div className="p-8 text-center">Carregando...</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b p-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-green-700">Área do Parceiro</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">Olá, {user.name}</span>
                    <Button variant="outline" size="sm" onClick={handleLogout}>Sair</Button>
                </div>
            </header>

            <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full">
                <Card>
                    <CardHeader>
                        <CardTitle>Novo Prontuário</CardTitle>
                        <CardDescription>Preencha os dados do cliente e do procedimento abaixo.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="client_name">Nome do Cliente</Label>
                                    <Input id="client_name" name="client_name" value={formData.client_name} onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_cpf">CPF</Label>
                                    <Input id="client_cpf" name="client_cpf" value={formData.client_cpf} onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_rg">RG</Label>
                                    <Input id="client_rg" name="client_rg" value={formData.client_rg} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_dob">Data de Nascimento</Label>
                                    <Input id="client_dob" name="client_dob" type="date" value={formData.client_dob} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_phone">Telefone</Label>
                                    <Input id="client_phone" name="client_phone" value={formData.client_phone} onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="client_cep">CEP</Label>
                                    <Input id="client_cep" name="client_cep" value={formData.client_cep} onChange={handleChange} />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <Label htmlFor="client_address">Endereço Completo</Label>
                                    <Input id="client_address" name="client_address" value={formData.client_address} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="border-t pt-6 space-y-4">
                                <h3 className="font-semibold text-lg">Informações do Procedimento</h3>
                                <div className="space-y-2">
                                    <Label htmlFor="procedure_description">Descrição do Procedimento</Label>
                                    <Textarea
                                        id="procedure_description"
                                        name="procedure_description"
                                        placeholder="Descreva o procedimento realizado..."
                                        value={formData.procedure_description}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="procedure_value">Valor</Label>
                                        <Input id="procedure_value" name="procedure_value" placeholder="R$ 0,00" value={formData.procedure_value} onChange={handleChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="payment_method">Forma de Pagamento</Label>
                                        <Input id="payment_method" name="payment_method" placeholder="Cartão, Pix, Dinheiro..." value={formData.payment_method} onChange={handleChange} required />
                                    </div>
                                </div>
                            </div>

                            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
                                {loading ? "Salvando..." : "Salvar Prontuário"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
