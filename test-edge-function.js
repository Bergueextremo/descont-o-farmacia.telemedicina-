// Script de teste para a Edge Function
const SUPABASE_URL = "https://pvrwqskfzdvixrdgpofv.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB2cndxc2tmemR2aXhyZGdwb2Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEwMzI4MTksImV4cCI6MjA2NjYwODgxOX0.XBSHS-iM0OuvSZLdvGooPzv-xQ3ruDXWVdQwWs9vOXA";

async function testEdgeFunction() {
  console.log('🧪 Testando Edge Function...');
  
  const testData = {
    name: "Teste Usuário",
    cpf: "12345678900",
    email: "teste@exemplo.com",
    birthdate: "1990-01-01",
    phone: "11999999999",
    gender: "Masculino"
  };

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/register-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify(testData)
    });

    console.log('📊 Status da resposta:', response.status);
    console.log('📋 Headers:', Object.fromEntries(response.headers.entries()));

    const result = await response.text();
    console.log('📄 Resposta completa:', result);

    try {
      const jsonResult = JSON.parse(result);
      console.log('✅ Resposta JSON:', jsonResult);
    } catch (e) {
      console.log('⚠️ Resposta não é JSON válido');
    }

  } catch (error) {
    console.error('❌ Erro na requisição:', error);
  }
}

// Executar o teste
testEdgeFunction(); 