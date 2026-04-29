-- Cria uma tabela para armazenar os IDs dos usuários que têm permissão de admin.
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_user FOREIGN KEY(id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Insere o primeiro administrador.
-- IMPORTANTE: Substitua pelo ID do usuário admin que já foi criado no Supabase.
-- O ID pode ser encontrado na seção "Authentication" do painel Supabase.
INSERT INTO public.admin_users (id) VALUES
    ('COLE_AQUI_O_USER_ID_DO_SEU_ADMIN')
ON CONFLICT (id) DO NOTHING; 