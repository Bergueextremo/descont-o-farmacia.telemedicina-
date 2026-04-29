-- MIGRAÇÃO PARA FUNCIONALIDADES DE VENDEDORES (CONSULTORES)
-- Execute este script no SQL Editor do seu Dashboard do Supabase

-- 1. Vincular códigos de acesso a vendedores
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='access_codes' AND column_name='seller_id') THEN
        ALTER TABLE public.access_codes ADD COLUMN seller_id UUID REFERENCES public.users(id);
    END IF;
END $$;

-- 2. Criar tabela de clientes dos vendedores para relatórios
CREATE TABLE IF NOT EXISTS public.seller_clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    cpf TEXT,
    email TEXT,
    phone TEXT,
    birthdate TEXT,
    gender TEXT,
    registration_source TEXT DEFAULT 'lp', -- 'lp' ou 'dashboard'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar RLS (Row Level Security)
ALTER TABLE public.seller_clients ENABLE ROW LEVEL SECURITY;

-- 4. Criar Políticas de Acesso
DROP POLICY IF EXISTS "Sellers can view own clients" ON public.seller_clients;
CREATE POLICY "Sellers can view own clients" ON public.seller_clients
    FOR SELECT USING (auth.uid() = seller_id);

DROP POLICY IF EXISTS "Admins can view all clients" ON public.seller_clients;
CREATE POLICY "Admins can view all clients" ON public.seller_clients
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid() AND users.profile_type = 'admin'
        )
    );

DROP POLICY IF EXISTS "Sellers can insert clients" ON public.seller_clients;
CREATE POLICY "Sellers can insert clients" ON public.seller_clients
    FOR INSERT WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "Service role and anon can insert" ON public.seller_clients;
CREATE POLICY "Service role and anon can insert" ON public.seller_clients
    FOR INSERT WITH CHECK (true);

-- 5. Atualizar comentários para clareza
COMMENT ON TABLE public.seller_clients IS 'Armazena leads/pacientes vinculados a vendedores específicos.';
