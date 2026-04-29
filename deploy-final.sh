#!/bin/bash

echo "🚀 Deploy Final do Sistema de Cadastro com Código de Acesso"
echo "=========================================================="

# Verificar se o Supabase CLI está instalado
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI não encontrado. Instale com: brew install supabase/tap/supabase"
    exit 1
fi

echo "📋 Passo 1: Verificando login no Supabase..."
supabase status

echo ""
echo "📋 Passo 2: Executando migração do banco de dados..."
echo "⚠️  IMPORTANTE: Execute o seguinte script no SQL Editor do Supabase:"
echo ""
echo "--- COPIAR E EXECUTAR NO SUPABASE ---"
cat supabase/migrations/002_final_access_codes.sql
echo "--- FIM DO SCRIPT ---"
echo ""

echo "📋 Passo 3: Configurando secrets do Supabase..."
echo "⚠️  No dashboard do Supabase, vá para Settings > Edge Functions e adicione:"
echo ""
echo "CLUBE_CERTO_CNPJ=40227013000112"
echo "CLUBE_CERTO_PASSWORD=medicvision@2985"
echo "SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_aqui"
echo ""

read -p "Pressione ENTER após configurar os secrets..."

echo "📋 Passo 4: Deploy da Edge Function..."
supabase functions deploy register-user

echo ""
echo "✅ Deploy concluído!"
echo ""
echo "🎯 Próximos passos para testar:"
echo "1. Acesse seu site"
echo "2. Use um dos códigos de exemplo:"
echo "   - SAUDE2024 (válido por 1 ano)"
echo "   - GRATIS30 (válido por 6 meses)"
echo "3. Preencha o formulário"
echo "4. Verifique se o modal de sucesso aparece"
echo "5. Teste o botão 'Acessar Plataforma'"
echo ""
echo "🔗 Link da plataforma: https://www.saude.clubecerto.com.br/medicvision/login"
echo ""
echo "📊 Para monitorar:"
echo "- Logs: Dashboard Supabase > Edge Functions > register-user > Logs"
echo "- Códigos: SQL Editor > SELECT * FROM access_codes;" 