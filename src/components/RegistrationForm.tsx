import React from 'react';
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import SuccessModal from "./SuccessModal";

interface FormData {
  accessCode: string;
  name: string;
  cpf: string;
  email: string;
  birthdate: string;
  phone: string;
  gender: string;
}

const RegistrationForm = () => {
  const [formData, setFormData] = useState<FormData>({
    accessCode: "",
    name: "",
    cpf: "",
    email: "",
    birthdate: "",
    phone: "",
    gender: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { toast } = useToast();

  const registerUser = async (userData: FormData) => {
    console.log('Enviando dados para a função edge:', userData);
    const { data, error } = await supabase.functions.invoke('register-user', {
      body: userData
    });
    if (error) {
      console.error('Erro da função edge:', error);
      throw new Error(error.message || 'Erro na comunicação com o servidor');
    }
    console.log('Resposta da função edge:', data);
    return data;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!formData.accessCode || !formData.name || !formData.cpf || !formData.email ||
        !formData.birthdate || !formData.phone || !formData.gender) {
        toast({ title: "Campos obrigatórios", description: "Por favor, preencha todos os campos obrigatórios.", variant: "destructive" });
        return;
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(formData.email)) {
        toast({ title: "Email inválido", description: "Por favor, insira um email válido.", variant: "destructive" });
        return;
      }
      const cpfNumbers = formData.cpf.replace(/\D/g, '');
      if (cpfNumbers.length !== 11) {
        toast({ title: "CPF inválido", description: "Por favor, insira um CPF válido com 11 dígitos.", variant: "destructive" });
        return;
      }

      const result = await registerUser(formData);

      if (result.success) {
        setShowSuccessModal(true);
      } else {
        toast({ title: "Erro no cadastro", description: result.error || "Houve um problema ao realizar seu cadastro.", variant: "destructive" });
      }
    } catch (error) {
      console.error('Erro no processo de cadastro:', error);
      let errorMessage = "Houve um problema ao realizar seu cadastro. Por favor, tente novamente.";
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        errorMessage = "Erro de conexão. Verifique sua internet e tente novamente.";
      } else if (error.message.includes('timeout')) {
        errorMessage = "A operação demorou muito para responder. Tente novamente.";
      } else if (error.message.includes('Código de acesso')) {
        errorMessage = error.message;
      }
      toast({ title: "Erro no cadastro", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'cpf') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})/, '$1-$2').replace(/(-\d{2})\d+?$/, '$1');
      setFormData({ ...formData, [name]: formatted });
    } else if (name === 'phone') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2').replace(/(\d{4})-(\d)(\d{4})/, '$1$2-$3').replace(/(-\d{4})\d+?$/, '$1');
      setFormData({ ...formData, [name]: formatted });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleGenderChange = (value: string) => {
    setFormData({ ...formData, gender: value });
  };

  const inputClasses = "h-12 bg-white/20 backdrop-blur-sm border border-white/30 focus:border-white focus:ring-white/20 rounded-xl text-white placeholder:text-white/60";

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="accessCode" className="text-white font-medium text-sm">
            Código de Acesso / Consultor
          </Label>
          <Input
            id="accessCode"
            name="accessCode"
            type="text"
            placeholder="Digite o código fornecido"
            value={formData.accessCode}
            onChange={handleChange}
            required
            disabled={isLoading}
            className={inputClasses}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-white font-medium text-sm">
            Nome Completo
          </Label>
          <Input id="name" name="name" type="text" value={formData.name} onChange={handleChange} placeholder="Seu nome completo" className={inputClasses} required disabled={isLoading} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="cpf" className="text-white font-medium text-sm">CPF</Label>
            <Input id="cpf" name="cpf" type="text" value={formData.cpf} onChange={handleChange} placeholder="000.000.000-00" className={inputClasses} maxLength={14} required disabled={isLoading} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-white font-medium text-sm">Telefone com DDD</Label>
            <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="(11) 99999-9999" className={inputClasses} maxLength={15} required disabled={isLoading} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-white font-medium text-sm">E-mail</Label>
          <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="seu.email@exemplo.com" className={inputClasses} required disabled={isLoading} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="birthdate" className="text-white font-medium text-sm">Data de Nascimento</Label>
            <Input id="birthdate" name="birthdate" type="date" value={formData.birthdate} onChange={handleChange} className={inputClasses} required disabled={isLoading} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="gender" className="text-white font-medium text-sm">Sexo</Label>
            <Select value={formData.gender} onValueChange={handleGenderChange} required disabled={isLoading}>
              <SelectTrigger className={inputClasses}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Masculino">Masculino</SelectItem>
                <SelectItem value="Feminino">Feminino</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#113A5D] py-6 text-base font-bold rounded-xl shadow-elevated transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-2"
        >
          {isLoading ? "Processando..." : "QUERO MEU VOUCHER"}
        </Button>

        <p className="text-xs text-white/50 text-center">
          Seus dados são protegidos conforme a LGPD.
        </p>
      </form>

      <SuccessModal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} />
    </>
  );
};

export default RegistrationForm;
