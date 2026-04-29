
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
    Users,
    UserPlus,
    LogOut,
    LayoutDashboard,
    ClipboardList,
    TrendingUp,
    Search,
    Eye
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export default function SellerDashboard() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [sellerCode, setSellerCode] = useState<string>("");
    const [clients, setClients] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        name: "",
        cpf: "",
        email: "",
        phone: "",
        birthdate: "",
        gender: "Masculino",
        observations: ""
    });
    const [selectedClient, setSelectedClient] = useState<any>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
            navigate("/vendedor/login");
            return;
        }

        const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', authUser.id)
            .single();

        if (!profile || (profile.profile_type !== 'seller' && profile.profile_type !== 'admin')) {
            navigate("/");
            return;
        }

        setUser(profile);
        fetchSellerData(authUser.id);
    };

    const fetchSellerData = async (sellerId: string) => {
        setLoadingData(true);
        try {
            // Fetch seller code
            const { data: codeData } = await supabase
                .from('access_codes')
                .select('code')
                .eq('seller_id', sellerId)
                .maybeSingle();

            if (codeData) setSellerCode(codeData.code);

            // Fetch clients
            const { data: clientData, error } = await supabase
                .from('seller_clients')
                .select('*')
                .eq('seller_id', sellerId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setClients(clientData || []);

        } catch (error: any) {
            console.error('Error fetching dashboard data:', error);
            toast({
                variant: "destructive",
                title: "Erro ao carregar dados",
                description: error.message
            });
        } finally {
            setLoadingData(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Salvar localmente para o relatório do vendedor
            // Tenta inserir com observações primeiro, se falhar tenta sem (caso a coluna não exista)
            const insertData: any = {
                seller_id: user.id,
                name: formData.name,
                cpf: formData.cpf,
                email: formData.email,
                phone: formData.phone,
                birthdate: formData.birthdate,
                gender: formData.gender,
                registration_source: 'dashboard'
            };

            if (formData.observations) {
                insertData.observations = formData.observations;
            }

            const { error: localError } = await supabase
                .from('seller_clients')
                .insert([insertData]);

            if (localError) {
                // Se o erro for especificamente a falta da coluna observations, tenta sem ela
                if (localError.message.includes('observations') || localError.code === 'PGRST204') {
                    console.warn("Coluna 'observations' não encontrada no banco. Tentando cadastro sem observações...");
                    const fallbackData = { ...insertData };
                    delete fallbackData.observations;

                    const { error: retryError } = await supabase
                        .from('seller_clients')
                        .insert([fallbackData]);

                    if (retryError) throw retryError;
                } else {
                    throw localError;
                }
            }

            // 2. Chamar a integração TeleSaaS (via edge function)
            // Preparando objeto compatível com RegistrationForm/register-user
            const integrationData = {
                accessCode: sellerCode,
                registration_source: 'dashboard',
                ...formData
            };

            await supabase.functions.invoke('register-user', {
                body: integrationData
            });

            toast({
                title: "Paciente cadastrado!",
                description: "Os dados foram salvos e integrados com sucesso.",
            });

            setFormData({
                name: "",
                cpf: "",
                email: "",
                phone: "",
                birthdate: "",
                gender: "Masculino",
                observations: ""
            });

            fetchSellerData(user.id);

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Erro ao cadastrar",
                description: error.message || "Ocorreu um erro ao tentar salvar os dados.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate("/vendedor/login");
    };

    if (!user) return <div className="p-8 text-center">Carregando perfil...</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="bg-green-600 p-1.5 rounded-lg">
                            <LayoutDashboard className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-gray-900 hidden md:block">Portal do Consultor</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-gray-900 leading-none">{user.name}</p>
                            <p className="text-xs text-gray-500 mt-1">Código: <span className="font-mono font-bold text-green-700">{sellerCode || "---"}</span></p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-500 hover:text-red-600">
                            <LogOut className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </header>

            <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Card className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs uppercase font-bold text-gray-500">Total de Pacientes</CardDescription>
                            <CardTitle className="text-3xl flex items-center justify-between">
                                {clients.length}
                                <Users className="w-6 h-6 text-blue-500 opacity-50" />
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-l-4 border-l-green-500">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs uppercase font-bold text-gray-500">Vindos da Landing Page</CardDescription>
                            <CardTitle className="text-3xl flex items-center justify-between">
                                {clients.filter(c => c.registration_source === 'lp').length}
                                <TrendingUp className="w-6 h-6 text-green-500 opacity-50" />
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-l-4 border-l-purple-500">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs uppercase font-bold text-gray-500">Links de Divulgação</CardDescription>
                            <CardTitle className="text-lg flex items-center gap-2">
                                {sellerCode ? "Ativo" : "Inativo"}
                                <div className={`w-3 h-3 rounded-full ${sellerCode ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Form Column */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="shadow-md">
                            <CardHeader className="bg-green-50 border-b">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <UserPlus className="w-5 h-5 text-green-600" /> Cadastrar Paciente
                                </CardTitle>
                                <CardDescription>Insira os dados para criar o acesso.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="name">Nome Completo</Label>
                                        <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="cpf">CPF (somente números)</Label>
                                        <Input id="cpf" name="cpf" value={formData.cpf} onChange={handleChange} required />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email">E-mail</Label>
                                        <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="phone">Telefone</Label>
                                        <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="birthdate">Nascimento</Label>
                                            <Input id="birthdate" name="birthdate" type="date" value={formData.birthdate} onChange={handleChange} required />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label htmlFor="gender">Sexo</Label>
                                            <select
                                                id="gender"
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleChange}
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                required
                                            >
                                                <option value="Masculino">Masculino</option>
                                                <option value="Feminino">Feminino</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="observations">Observações / Notas</Label>
                                        <Textarea
                                            id="observations"
                                            name="observations"
                                            placeholder="Alguma informação adicional sobre o paciente..."
                                            value={formData.observations}
                                            onChange={(e) => setFormData({ ...formData, [e.target.name]: e.target.value })}
                                            className="min-h-[80px]"
                                        />
                                    </div>
                                    <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 mt-4" disabled={loading || !sellerCode}>
                                        {loading ? "Processando..." : (sellerCode ? "Finalizar Cadastro" : "Aguardando Código")}
                                    </Button>
                                    {!sellerCode && (
                                        <p className="text-[10px] text-red-500 text-center uppercase font-bold mt-2">Você precisa de um código ativo para cadastrar.</p>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Table Column */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-md h-full">
                            <CardHeader className="border-b flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <ClipboardList className="w-5 h-5 text-blue-600" /> Meus Pacientes
                                    </CardTitle>
                                    <CardDescription>Histórico de cadastros vinculados ao seu código.</CardDescription>
                                </div>
                                <div className="relative w-48">
                                    <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-gray-400" />
                                    <Input placeholder="Buscar..." className="pl-9 h-9 text-xs" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-gray-50">
                                            <TableRow>
                                                <TableHead>Nome</TableHead>
                                                <TableHead>CPF</TableHead>
                                                <TableHead>Origem</TableHead>
                                                <TableHead>Data</TableHead>
                                                <TableHead className="text-right">Ações</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {loadingData ? (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center py-8">Carregando dados...</TableCell>
                                                </TableRow>
                                            ) : clients.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                                                        <Users className="w-12 h-12 mx-auto opacity-10 mb-2" />
                                                        Nenhum paciente encontrado.
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                clients.map((client) => (
                                                    <TableRow key={client.id} className="hover:bg-gray-50/50">
                                                        <TableCell className="font-medium">{client.name}</TableCell>
                                                        <TableCell className="text-xs text-gray-500">{client.cpf}</TableCell>
                                                        <TableCell>
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${client.registration_source === 'lp'
                                                                ? 'bg-blue-100 text-blue-700'
                                                                : 'bg-green-100 text-green-700'
                                                                }`}>
                                                                {client.registration_source === 'lp' ? 'LP Site' : 'Interno'}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="text-xs text-gray-400">
                                                            {new Date(client.created_at).toLocaleDateString('pt-BR')}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedClient(client);
                                                                    setIsDetailsOpen(true);
                                                                }}
                                                                className="h-8 w-8 p-0"
                                                            >
                                                                <Eye className="w-4 h-4 text-gray-500" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Detalhes do Paciente</DialogTitle>
                        <DialogDescription>
                            Informações completas do cadastro.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedClient && (
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Nome</p>
                                    <p className="text-sm font-semibold">{selectedClient.name}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">CPF</p>
                                    <p className="text-sm">{selectedClient.cpf}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">E-mail</p>
                                    <p className="text-sm">{selectedClient.email}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Telefone</p>
                                    <p className="text-sm">{selectedClient.phone || "Não informado"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Nascimento</p>
                                    <p className="text-sm">
                                        {selectedClient.birthdate ? new Date(selectedClient.birthdate).toLocaleDateString('pt-BR') : "Não informado"}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Sexo</p>
                                    <p className="text-sm">{selectedClient.gender}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Origem</p>
                                    <p className="text-sm">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${selectedClient.registration_source === 'lp'
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'bg-green-100 text-green-700'
                                            }`}>
                                            {selectedClient.registration_source === 'lp' ? 'LP Site' : 'Interno'}
                                        </span>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Data de Cadastro</p>
                                    <p className="text-sm">
                                        {new Date(selectedClient.created_at).toLocaleDateString('pt-BR')} às {new Date(selectedClient.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                            {selectedClient.observations && (
                                <div className="space-y-1 border-t pt-4">
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Observações</p>
                                    <p className="text-sm text-gray-700 whitespace-pre-wrap italic">"{selectedClient.observations}"</p>
                                </div>
                            )}
                        </div>
                    )}
                    <div className="flex justify-end pt-2">
                        <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>Fechar</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
