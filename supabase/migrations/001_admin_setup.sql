-- Cria a tabela para gerenciar os códigos de acesso que liberam o formulário de cadastro.
CREATE TABLE IF NOT EXISTS public.access_codes (
    code TEXT PRIMARY KEY,
    expiration_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cria uma tabela local para espelhar os usuários cadastrados e controlar o status do trial.
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cpf TEXT UNIQUE NOT NULL,
    name TEXT,
    email TEXT,
    status TEXT DEFAULT 'active_trial', -- Status podem ser: 'active_trial', 'active_paid', 'inactive'.
    trial_ends_at TIMESTAMPTZ,
    clube_certo_registered_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insere códigos de exemplo para que o sistema possa ser testado imediatamente.
INSERT INTO public.access_codes (code, expiration_date, description) VALUES
    ('SAUDE2024', NOW() + INTERVAL '1 year', 'Código geral de teste, válido por 1 ano'),
    ('PROJETOSOCIAL', NOW() + INTERVAL '6 months', 'Código para ações sociais, válido por 6 meses')
ON CONFLICT (code) DO NOTHING; 