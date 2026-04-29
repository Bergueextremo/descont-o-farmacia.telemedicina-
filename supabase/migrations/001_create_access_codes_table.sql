-- Criação da tabela access_codes para gerenciar códigos de acesso
CREATE TABLE IF NOT EXISTS access_codes (
    code TEXT PRIMARY KEY,
    expiration_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para melhorar performance das consultas
CREATE INDEX IF NOT EXISTS idx_access_codes_active_expired ON access_codes(is_active, expiration_date);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_access_codes_updated_at 
    BEFORE UPDATE ON access_codes 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Inserir alguns códigos de exemplo (você pode remover depois)
INSERT INTO access_codes (code, expiration_date, description) VALUES
('SAUDE2024', NOW() + INTERVAL '1 year', 'Código promocional Saúde 2024'),
('GRATIS30', NOW() + INTERVAL '6 months', 'Acesso gratuito por 30 dias'),
('TESTE123', NOW() + INTERVAL '1 month', 'Código de teste')
ON CONFLICT (code) DO NOTHING; 