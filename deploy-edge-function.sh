#!/bin/bash

echo "🚀 Deployando Edge Function para o Supabase..."

# Verificar se o Supabase CLI está instalado
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI não encontrado. Instale com: npm install -g supabase"
    exit 1
fi

# Fazer login no Supabase (se necessário)
echo "📝 Verificando login no Supabase..."
supabase status

# Deploy da Edge Function
echo "📦 Fazendo deploy da Edge Function 'register-user'..."
supabase functions deploy register-user

echo "✅ Deploy concluído!"
echo ""
echo "📋 Próximos passos:"
echo "1. Configure os secrets no dashboard do Supabase:"
echo "   - CLUBE_CERTO_CNPJ=40227013000112"
echo "   - CLUBE_CERTO_PASSWORD=medicvision@2985"
echo ""
echo "2. Teste a função no dashboard do Supabase"
echo "3. Verifique os logs para debug se necessário" 