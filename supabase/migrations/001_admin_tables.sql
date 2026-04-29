-- Cria a tabela para gerenciar os códigos de acesso que liberam o cadastro
CREATE TABLE IF NOT EXISTS public.access_codes (
    code TEXT PRIMARY KEY,
    expiration_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT
);

-- Cria uma tabela local para espelhar os usuários e controlar o status do trial
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cpf TEXT UNIQUE NOT NULL,
    name TEXT,
    email TEXT,
    status TEXT DEFAULT 'active_trial', -- Status: active_trial, active_paid, inactive
    trial_ends_at TIMESTAMPTZ
);

-- Insere códigos de exemplo para teste
INSERT INTO public.access_codes (code, expiration_date, description) VALUES
    ('SAUDE2024', NOW() + INTERVAL '1 year', 'Código de teste válido por 1 ano')
ON CONFLICT (code) DO NOTHING; 