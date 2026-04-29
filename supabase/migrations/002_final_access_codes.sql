-- Cria a tabela 'access_codes' para gerenciar os códigos de convite
CREATE TABLE IF NOT EXISTS access_codes (
    code TEXT PRIMARY KEY,
    expiration_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT
);

-- Insere códigos de exemplo para teste inicial
INSERT INTO access_codes (code, expiration_date, description) VALUES
    ('SAUDE2024', NOW() + INTERVAL '1 year', 'Código de exemplo: Válido por 1 ano'),
    ('GRATIS30', NOW() + INTERVAL '6 months', 'Código de exemplo: Válido por 6 meses')
ON CONFLICT (code) DO NOTHING; 