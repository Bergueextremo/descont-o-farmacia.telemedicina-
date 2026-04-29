
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, LayoutDashboard } from "lucide-react";

export default function SellerLogin() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        cpf: "",
        password: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;
        if (e.target.name === 'cpf') {
            value = value.replace(/\D/g, '').substring(0, 11);
        }
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const cleanCpf = formData.cpf.replace(/\D/g, '');
            if (cleanCpf.length !== 11) {
                throw new Error("CPF deve ter 11 dígitos.");
            }

            const email = `${cleanCpf}@vendedores.com`;

            const { error } = await supabase.auth.signInWithPassword({
                email: email,
                password: formData.password
            });

            if (error) throw error;

            // Check User Profile
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Usuário não encontrado.");

            const { data: profile, error: profileError } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();

            if (profileError) throw profileError;

            if (profile.profile_type !== 'seller' && profile.profile_type !== 'admin') {
                await supabase.auth.signOut();
                throw new Error("Acesso restrito a vendedores.");
            }

            toast({
                title: "Login realizado!",
                description: `Bem-vindo, ${profile.name}!`,
            });

            navigate("/vendedor/dashboard");

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Erro no login",
                description: error.message || "Verifique seu CPF e senha.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="mb-8 flex flex-col items-center">
                <div className="bg-green-600 p-3 rounded-2xl shadow-lg mb-4">
                    <LayoutDashboard className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">Saúde nas Cidades</h1>
                <p className="text-gray-500 font-medium">Portal do Consultor</p>
            </div>

            <Card className="w-full max-w-md shadow-xl border-t-4 border-t-green-600">
                <CardHeader>
                    <CardTitle>Login</CardTitle>
                    <CardDescription>Entre com seu CPF e senha para acessar seu painel.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="cpf">Seu CPF</Label>
                            <Input
                                id="cpf"
                                name="cpf"
                                placeholder="Apenas números"
                                value={formData.cpf}
                                onChange={handleChange}
                                required
                                className="h-12"
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label htmlFor="password">Sua Senha</Label>
                            </div>
                            <div className="relative">
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    className="pr-10 h-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg font-semibold mt-2" disabled={loading}>
                            {loading ? "Entrando..." : "Entrar no Painel"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <p className="mt-8 text-sm text-gray-500">
                Dificuldades no acesso? Contate o suporte administrativo.
            </p>
        </div>
    );
}
