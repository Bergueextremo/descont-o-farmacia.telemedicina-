
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff } from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";

export default function PartnerLogin() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: formData.email,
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

            if (profile.profile_type !== 'partner' && profile.profile_type !== 'admin') {
                // Allow admin to login here too if needed, or restrict. 
                // Assuming this is strictly for partners.
                await supabase.auth.signOut();
                throw new Error("Acesso restrito a parceiros. Entre em contato para se tornar um parceiro.");
            }

            if (profile.approval_status !== 'approved') {
                await supabase.auth.signOut();
                throw new Error("Sua conta ainda está pendente de aprovação. Aguarde contato da administração.");
            }

            toast({
                title: "Login realizado!",
                description: "Bem-vindo à área do parceiro.",
            });

            navigate("/parceiro/dashboard");

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Erro no login",
                description: error.message || "Verifique suas credenciais.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Login Parceiro</CardTitle>
                    <CardDescription>Acesse sua conta de parceiro.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <Label htmlFor="email">E-mail</Label>
                            <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Senha</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    className="pr-10"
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
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Entrando..." : "Entrar"}
                        </Button>
                    </form>
                    <div className="mt-4 text-center text-sm">
                        Não tem cadastro? <Button variant="link" className="p-0" onClick={() => navigate("/parceiro/cadastro")}>Seja Parceiro</Button>
                    </div>
                </CardContent>
            </Card>
            <WhatsAppButton />
        </div>
    );
}
