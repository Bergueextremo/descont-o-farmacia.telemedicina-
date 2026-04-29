
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, FileText, Upload } from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";

export default function PartnerRegister() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        cpf: "",
        phone: "",
        contract_url: ""
    });
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Sign up with Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        name: formData.name,
                        cpf: formData.cpf,
                        phone: formData.phone,
                        role: 'partner'
                    }
                }
            });

            if (authError) throw authError;

            if (!authData.user) throw new Error("Erro ao criar usuário");

            // 2. Insert into public.users
            // Note: If you have a trigger, this might be duplicate, but based on analysis, we likely need to insert or update.
            // We'll attempt an insert. If id conflicts, we update.
            const { error: dbError } = await supabase
                .from('users')
                .insert([
                    {
                        id: authData.user.id,
                        name: formData.name,
                        email: formData.email,
                        cpf: formData.cpf,
                        profile_type: 'partner',
                        approval_status: 'pending',
                        contract_url: formData.contract_url
                    }
                ])
                .select();

            if (dbError) {
                // If error is duplicate key, maybe try update?
                // But for now, throw.
                console.error("DB Error:", dbError);
                // If trigger exists, it might have created it. Let's try update if insert fails with PK violation.
                if (dbError.code === '23505') { // unique_violation
                    const { error: updateError } = await supabase
                        .from('users')
                        .update({
                            name: formData.name,
                            email: formData.email,
                            cpf: formData.cpf,
                            profile_type: 'partner',
                            approval_status: 'pending',
                            contract_url: formData.contract_url
                        })
                        .eq('id', authData.user.id);

                    if (updateError) throw updateError;
                } else {
                    throw dbError;
                }
            }

            toast({
                title: "Cadastro realizado com sucesso!",
                description: "Seu cadastro foi enviado para aprovação. Aguarde contato.",
            });

            navigate("/parceiro/login");

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Erro no cadastro",
                description: error.message || "Ocorreu um erro ao tentar se cadastrar.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `contracts/${fileName}`;

            const { error: uploadError, data } = await supabase.storage
                .from('contracts')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('contracts')
                .getPublicUrl(filePath);

            setFormData(prev => ({ ...prev, contract_url: publicUrl }));
            toast({
                title: "Contrato enviado!",
                description: "Arquivo anexado com sucesso.",
            });
        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Erro no upload",
                description: error.message,
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Seja Parceiro</CardTitle>
                    <CardDescription>Cadastre-se para acessar a área de parceiros.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                            <Label htmlFor="name">Nome Completo</Label>
                            <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
                        </div>
                        <div>
                            <Label htmlFor="cpf">CPF</Label>
                            <Input id="cpf" name="cpf" value={formData.cpf} onChange={handleChange} required />
                        </div>
                        <div>
                            <Label htmlFor="phone">Telefone</Label>
                            <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
                        </div>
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
                        <div className="p-4 border-2 border-dashed rounded-lg space-y-3 bg-blue-50/50 border-blue-200">
                            <div className="flex items-center gap-2 text-blue-700 font-semibold">
                                <FileText size={20} />
                                <span>Contrato de Credenciamento</span>
                            </div>
                            <p className="text-xs text-gray-600">
                                Baixe o modelo, assine via GOV.BR e anexe o arquivo PDF aqui.
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => window.open('/contract-model.pdf', '_blank')}
                                >
                                    Baixar Modelo
                                </Button>
                                <div className="flex-1 relative">
                                    <Input
                                        id="contract"
                                        type="file"
                                        accept=".pdf"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        className="w-full gap-2"
                                        disabled={uploading}
                                        onClick={() => document.getElementById('contract')?.click()}
                                    >
                                        <Upload size={16} />
                                        {uploading ? "Enviando..." : formData.contract_url ? "Alterar PDF" : "Anexar PDF"}
                                    </Button>
                                </div>
                            </div>
                            {formData.contract_url && (
                                <div className="text-[10px] text-green-600 font-medium truncate">
                                    ✓ Contrato anexado com sucesso
                                </div>
                            )}
                        </div>

                        <Button type="submit" className="w-full" disabled={loading || uploading}>
                            {loading ? "Cadastrando..." : "Cadastrar"}
                        </Button>
                    </form>
                    <div className="mt-4 text-center text-sm">
                        Já tem conta? <Button variant="link" className="p-0" onClick={() => navigate("/parceiro/login")}>Fazer Login</Button>
                    </div>
                </CardContent>
            </Card>
            <WhatsAppButton />
        </div>
    );
}
