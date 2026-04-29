-- Cria a tabela 'access_codes' se ela ainda não existir.
-- Esta tabela vai gerenciar todos os códigos de convite para o cadastro.
CREATE TABLE IF NOT EXISTS access_codes (
    code TEXT PRIMARY KEY,
    expiration_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT
);

-- Insere alguns códigos de exemplo para que eu possa testar o sistema imediatamente.
INSERT INTO access_codes (code, expiration_date, description) VALUES
    ('SAUDE2024', NOW() + INTERVAL '1 year', 'Código geral de teste, válido por 1 ano'),
    ('PROJETOSOCIAL', NOW() + INTERVAL '6 months', 'Código para ações sociais, válido por 6 meses')
ON CONFLICT (code) DO NOTHING; 