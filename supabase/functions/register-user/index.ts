// Importa os pacotes necessários do Deno e Supabase
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Define os cabeçalhos de CORS para permitir que seu site chame esta função
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Em produção, mude para o seu domínio exato para mais segurança
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Inicia o servidor da função, que ficará escutando por requisições
serve(async (req) => {
  // Responde à requisição pré-voo de CORS do navegador
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Inicializa um cliente do Supabase para interagir com o banco de dados
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '', // Usa a chave anônima pública
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // Pega os dados enviados pelo formulário do front-end
    const userDataFromForm = await req.json()
    console.log('Dados recebidos do formulário:', userDataFromForm);

    // Validação inicial dos dados recebidos
    if (!userDataFromForm.name || !userDataFromForm.cpf || !userDataFromForm.email || !userDataFromForm.accessCode || !userDataFromForm.gender) {
      console.error('Dados insuficientes:', userDataFromForm);
      throw new Error('Todos os campos, incluindo o código de acesso, são obrigatórios.');
    }

    // --- ETAPA 1: Validar o Código de Acesso no seu Banco de Dados ---
    console.log('Verificando código de acesso:', userDataFromForm.accessCode);
    const { data: validCode, error: codeError } = await supabaseClient
      .from('access_codes')
      .select('expiration_date, is_active, seller_id')
      .eq('code', userDataFromForm.accessCode)
      .single();

    console.log('Resultado da verificação do código:', { validCode, codeError });

    if (codeError || !validCode) {
      console.error('Código de acesso inválido:', codeError);
      throw new Error('Código de acesso inválido.');
    }
    if (!validCode.is_active) {
      console.error('Código inativo:', validCode);
      throw new Error('Este código de acesso não está mais ativo.');
    }
    if (new Date(validCode.expiration_date) < new Date()) {
      console.error('Código expirado:', validCode);
      throw new Error('Este código de acesso expirou.');
    }

    // --- ETAPA 1.1: Vincular ao Vendedor (se aplicável) ---
    // IMPORTANTE: Só inserimos em seller_clients aqui se a origem for 'lp' (vinda do site externo)
    // Se for 'dashboard' (cadastro interno pelo consultor), o próprio frontend já inseriu para evitar duplicidade.
    if (validCode.seller_id) {
      console.log('Código vinculado ao vendedor:', validCode.seller_id);

      const source = userDataFromForm.registration_source || 'lp';

      if (source === 'lp') {
        const { error: sellerClientError } = await supabaseClient
          .from('seller_clients')
          .insert({
            seller_id: validCode.seller_id,
            name: userDataFromForm.name,
            cpf: userDataFromForm.cpf.replace(/[^\d]/g, ''),
            email: userDataFromForm.email,
            phone: userDataFromForm.phone ? userDataFromForm.phone.replace(/[^\d]/g, '') : '',
            birthdate: userDataFromForm.birthdate,
            gender: userDataFromForm.gender,
            registration_source: 'lp'
          });

        if (sellerClientError) {
          console.error('Erro ao vincular paciente ao vendedor:', sellerClientError);
        }
      } else {
        console.log('Pulando inserção em seller_clients pois a origem não é LP:', source);
      }
    }

    // --- ETAPA 2: Preparar os dados para a TeleSaaS (MedVision) ---
    const cleanCpf = userDataFromForm.cpf.replace(/[^\d]/g, '');
    const cleanPhone = userDataFromForm.phone ? userDataFromForm.phone.replace(/[^\d]/g, '') : '';

    // Converte "Masculino"/"Feminino" para "M"/"F"
    // Se vier vazio ou diferente, usa 'M' como fallback ou você pode decidir lançar erro
    const genderInitial = userDataFromForm.gender ? userDataFromForm.gender.charAt(0).toUpperCase() : 'M';

    // Mapeamento para o payload da TeleSaaS
    const telesaasPayload = {
      name: userDataFromForm.name,
      cpf: cleanCpf,
      email: userDataFromForm.email,
      birth_date: userDataFromForm.birthdate, // O formulário já envia YYYY-MM-DD
      phone: cleanPhone,
      gender: genderInitial,
      // O formulário atual não coleta endereço, então não enviamos o objeto address
      // Caso precise no futuro, adicione aqui: address: { ... }
    };

    console.log('Payload para TeleSaaS:', telesaasPayload);

    // --- ETAPA 3: Enviar para a API da TeleSaaS ---
    const telesaasUrl = 'https://medvisiontelemedicina.telesaas.com.br/api/clinic/create-patient/';
    const telesaasToken = Deno.env.get('TELESAAS_BEARER_TOKEN');

    if (!telesaasToken) {
      throw new Error('Configuração de servidor incompleta: TELESAAS_BEARER_TOKEN não encontrado.');
    }

    console.log('Enviando requisição para TeleSaaS...');

    const response = await fetch(telesaasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${telesaasToken}`,
      },
      body: JSON.stringify(telesaasPayload),
    });

    console.log('Status da resposta TeleSaaS:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Erro na resposta da TeleSaaS:', errorText);

      // Tenta fazer parse do JSON de erro se possível
      let errorMessage = 'Erro ao cadastrar paciente na plataforma de telemedicina.';
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.message || errorJson.error) {
          errorMessage = `Erro: ${errorJson.message || errorJson.error}`;
        }
      } catch (e) {
        // Se não for JSON, usa o texto puro ou mensagem genérica
        if (response.status === 401) errorMessage = 'Erro de autenticação na integração.';
        if (response.status === 409) errorMessage = 'Paciente já cadastrado.'; // Exemplo de conflito
      }

      throw new Error(errorMessage);
    }

    const responseData = await response.json();
    console.log('Dados da resposta TeleSaaS:', responseData);

    // --- ETAPA FINAL: Retornar Sucesso para o Front-End ---
    return new Response(JSON.stringify({
      success: true,
      message: 'Cadastro realizado com sucesso!',
      integrationData: responseData
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    // Se qualquer parte do processo falhar, captura o erro e envia uma resposta clara
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Erro geral na Edge Function:', errorMessage);

    // Retornamos 200 com success: false para que o frontend possa ler a mensagem de erro
    // ao invés de cair no catch generico do supabase.functions.invoke
    return new Response(JSON.stringify({ success: false, error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }
})
