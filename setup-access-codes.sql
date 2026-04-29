-- Script para configurar códigos de acesso no Supabase
-- Execute este script no SQL Editor do Supabase

-- 1. Criar a tabela access_codes (se não existir)
CREATE TABLE IF NOT EXISTS access_codes (
    code TEXT PRIMARY KEY,
    expiration_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.1. Adicionar coluna updated_at se não existir (para tabelas já criadas)
ALTER TABLE access_codes 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Criar índice para melhorar performance
CREATE INDEX IF NOT EXISTS idx_access_codes_active_expired ON access_codes(is_active, expiration_date);

-- 3. Criar trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_access_codes_updated_at ON access_codes;
CREATE TRIGGER update_access_codes_updated_at 
    BEFORE UPDATE ON access_codes 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 4. Inserir códigos de exemplo (você pode modificar conforme necessário)
INSERT INTO access_codes (code, expiration_date, description) VALUES
('SAUDE2024', NOW() + INTERVAL '1 year', 'Código promocional Saúde 2024'),
('GRATIS30', NOW() + INTERVAL '6 months', 'Acesso gratuito por 30 dias'),
('TESTE123', NOW() + INTERVAL '1 month', 'Código de teste'),
('PROMO50', NOW() + INTERVAL '3 months', 'Promoção especial 50% desconto'),
('VIP2024', NOW() + INTERVAL '1 year', 'Acesso VIP 2024')
ON CONFLICT (code) DO UPDATE SET
    expiration_date = EXCLUDED.expiration_date,
    is_active = EXCLUDED.is_active,
    description = EXCLUDED.description,
    updated_at = NOW();

-- 5. Verificar os códigos inseridos
SELECT 
    code,
    expiration_date,
    is_active,
    description,
    created_at
FROM access_codes 
ORDER BY created_at DESC; 