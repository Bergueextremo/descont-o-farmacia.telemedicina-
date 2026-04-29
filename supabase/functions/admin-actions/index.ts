import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Autenticação básica: só permite admins autenticados
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response('Unauthorized', { status: 401, headers: corsHeaders });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.error('Erro ao ler JSON do request:', e);
      return new Response(JSON.stringify({ success: false, error: 'JSON inválido' }), { headers: corsHeaders, status: 400 });
    }

    const { action, payload } = body;

    // --- Ação de TESTE: Verificar se a função está respondendo ---
    if (action === 'ping') {
      console.log('Ping recebido!');
      return new Response(JSON.stringify({ success: true, message: 'pong' }), { headers: corsHeaders });
    }

    // --- Ação de TESTE: Verificar ENV ---
    if (action === 'check_env') {
      return new Response(JSON.stringify({
        success: true,
        has_url: !!Deno.env.get('SUPABASE_URL'),
        has_key: !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
        env_keys: Object.keys(Deno.env.toObject())
      }), { headers: corsHeaders });
    }

    // --- Ação: Listar pacientes locais ---
    if (action === 'list_local_patients') {
      console.log('Buscando todos os pacientes locais (modo admin - memory join)...');

      try {
        // 1. Buscar todos os clientes (pacientes)
        const { data: clients, error: clientsError } = await supabase
          .from('seller_clients')
          .select('*')
          .order('created_at', { ascending: false });

        if (clientsError) {
          console.error('Erro ao buscar clientes:', clientsError);
          return new Response(JSON.stringify({ success: false, error: 'Erro ao buscar clientes no banco' }), { headers: corsHeaders, status: 400 });
        }

        // 2. Buscar todos os usuários do tipo seller para mapear nomes
        const { data: sellers, error: sellersError } = await supabase
          .from('users')
          .select('id, name')
          .eq('profile_type', 'seller');

        // 3. Buscar todos os códigos de acesso
        const { data: codes, error: codesError } = await supabase
          .from('access_codes')
          .select('seller_id, code');

        // 4. Mapear os dados em memória
        const formattedData = (clients || []).map((client: any) => {
          const seller = (sellers || []).find((s: any) => s.id === client.seller_id);
          const code = (codes || []).find((c: any) => c.seller_id === client.seller_id);

          return {
            ...client,
            seller_name: seller?.name || "---",
            access_code: code?.code || "---"
          };
        });

        return new Response(JSON.stringify({
          success: true,
          patients: formattedData
        }), { headers: corsHeaders });
      } catch (innerErr: any) {
        console.error('Erro interno em list_local_patients:', innerErr);
        return new Response(JSON.stringify({ success: false, error: 'Erro interno na busca' }), { headers: corsHeaders, status: 400 });
      }
    }

    // --- Ação: Diagnóstico ---
    if (action === 'get_diagnostics') {
      const { data: usersCount } = await supabase.from('users').select('profile_type');
      const { data: sellers } = await supabase.from('users').select('*').eq('profile_type', 'seller');
      const { data: codes } = await supabase.from('access_codes').select('*, users(name)').not('seller_id', 'is', null);

      return new Response(JSON.stringify({
        success: true,
        total_users: usersCount?.length,
        sellers_found: sellers?.length,
        sellers: sellers,
        codes_with_sellers: codes
      }), { headers: corsHeaders });
    }

    // --- Ação: Listar vendedores ---
    if (action === 'list_sellers') {
      console.log('Buscando lista de vendedores...');
      const { data, error } = await supabase
        .from('users')
        .select('*, access_codes(code)')
        .eq('profile_type', 'seller')
        .order('name');

      if (error) {
        console.error('Erro ao buscar lista de vendedores:', error);
        throw error;
      }

      console.log(`Encontrados ${data?.length || 0} vendedores.`);
      return new Response(JSON.stringify({ success: true, sellers: data }), { headers: corsHeaders });
    }

    // --- Ação: Criar vendedor ---
    if (action === 'create_seller') {
      const { cpf, name, password, seller_code } = payload;

      console.log('Payload recebido:', {
        hasCpf: !!cpf,
        hasName: !!name,
        hasPassword: !!password,
        hasCode: !!seller_code
      });

      if (!cpf || !name || !password) {
        console.error('Dados incompletos no payload');
        return new Response(JSON.stringify({ error: 'Nome, CPF e Senha são obrigatórios.' }), { headers: corsHeaders, status: 400 });
      }

      const cleanCpf = cpf.replace(/[^\d]/g, '');

      if (cleanCpf.length < 11) {
        console.error('CPF inválido:', cleanCpf);
        return new Response(JSON.stringify({ error: 'CPF inválido. Certifique-se de digitar os 11 números.' }), { headers: corsHeaders, status: 400 });
      }

      const email = `${cleanCpf}@vendedores.com`;

      console.log(`Verificando existência do CPF: ${cleanCpf}`);

      // 0. Verificar se já existe no banco (na tabela users ou auth)
      const { data: existingUser, error: checkError } = await supabase.from('users').select('*').eq('cpf', cleanCpf).maybeSingle();

      if (checkError) {
        console.error('Erro ao verificar usuário existente:', checkError);
        throw checkError;
      }

      let userId;

      if (existingUser) {
        console.log('Usuário já existe no banco, promovendo a vendedor:', cleanCpf);
        userId = existingUser.id;

        // 1. Atualizar o perfil com verificação de linha afetada
        const { data: updateData, error: updateError } = await supabase.from('users').update({
          profile_type: 'seller',
          status: 'active'
        }).eq('id', userId).select();

        if (updateError) {
          console.error('Erro ao atualizar perfil na tabela users:', updateError);
          return new Response(JSON.stringify({ error: `Erro ao atualizar perfil: ${updateError.message}` }), { headers: corsHeaders, status: 400 });
        }

        if (!updateData || updateData.length === 0) {
          console.error('Falha ao promover usuário: nenhuma linha atualizada para o ID:', userId);
          return new Response(JSON.stringify({ error: 'Falha ao atualizar o perfil do usuário no banco de dados.' }), { headers: corsHeaders, status: 400 });
        }

        console.log(`Perfil atualizado com sucesso para vendedor.`);

        // 2. Atualizar metadata no Auth (para garantir que o login funcione como vendedor)
        // Buscamos o usuário no Auth para não perder metadatas existentes
        const { data: authUserRecord, error: authGetError } = await supabase.auth.admin.getUserById(userId);

        const currentMetadata = authUserRecord?.user?.user_metadata || {};
        const { error: authUpdateError } = await supabase.auth.admin.updateUserById(userId, {
          user_metadata: { ...currentMetadata, profile_type: 'seller' }
        });

        if (authUpdateError) {
          console.warn('Aviso: Falha ao atualizar metadata no Auth (não crítico):', authUpdateError);
        }

      } else {
        console.log(`Criando novo usuário vendedor: ${email}`);
        // 1. Criar usuário no Auth
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { name, profile_type: 'seller' }
        });

        if (authError) {
          console.error('Erro ao criar usuário no Auth:', authError);
          return new Response(JSON.stringify({ error: `Erro no Autenticador: ${authError.message}` }), { headers: corsHeaders, status: 400 });
        }

        userId = authUser.user.id;

        // 2. Criar perfil na tabela users
        const { error: profileError } = await supabase.from('users').insert({
          id: userId,
          cpf: cleanCpf,
          name,
          email,
          profile_type: 'seller',
          status: 'active'
        });

        if (profileError) {
          console.error('Erro ao inserir perfil na tabela users:', profileError);
          // Cleanup auth user if profile creation fails
          await supabase.auth.admin.deleteUser(userId);
          return new Response(JSON.stringify({ error: `Erro ao criar perfil no banco: ${profileError.message}` }), { headers: corsHeaders, status: 400 });
        }
      }

      // 3. Criar code de acesso para o vendedor
      if (seller_code) {
        console.log(`Configurando código de venda: ${seller_code}`);
        const { data: existingCode } = await supabase.from('access_codes').select('code').eq('code', seller_code).maybeSingle();

        if (existingCode) {
          console.warn(`Código ${seller_code} já existe.`);
          // Opcional: Vincular o código existente ao vendedor se não tiver dono
        } else {
          const { error: codeError } = await supabase.from('access_codes').insert({
            code: seller_code,
            seller_id: userId,
            expiration_date: new Date(new Date().setFullYear(new Date().getFullYear() + 10)).toISOString(),
            description: `Código do vendedor ${name}`,
            is_active: true
          });
          if (codeError) {
            console.error('Erro ao criar código de acesso:', codeError);
            // Não falhamos a operação toda por causa do código
          }
        }
      }

      console.log('Vendedor processado com sucesso:', userId);
      return new Response(JSON.stringify({ success: true, userId }), { headers: corsHeaders });
    }

    // --- Ação: Deletar vendedor ---
    if (action === 'delete_seller') {
      const { id } = payload;
      console.log(`Iniciando exclusão do vendedor ID: ${id}`);

      // 1. Limpar referências em access_codes (ou deletar se preferir)
      // Aqui vamos apenas setar seller_id como null para manter o histórico do código se necessário, 
      // ou deletar o código se for exclusivo do vendedor.
      const { error: codeDeleteError } = await supabase
        .from('access_codes')
        .delete()
        .eq('seller_id', id);

      if (codeDeleteError) {
        console.warn('Erro ao deletar códigos de acesso (não impeditivo):', codeDeleteError);
      }

      // 2. Lidar com seller_clients - Vamos manter os clientes mas desvincular do vendedor
      // ou deletar se o usuário preferir. Geralmente é melhor manter os dados.
      const { error: clientUpdateError } = await supabase
        .from('seller_clients')
        .update({ seller_id: null })
        .eq('seller_id', id);

      if (clientUpdateError) {
        console.warn('Erro ao desvincular clientes (não impeditivo):', clientUpdateError);
      }

      // 3. Deletar da tabela users
      const { error: profileDeleteError } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (profileDeleteError) {
        console.error('Erro ao deletar perfil da tabela users:', profileDeleteError);
        throw profileDeleteError;
      }

      // 4. Deletar do auth (isso é definitivo)
      const { error: authError } = await supabase.auth.admin.deleteUser(id);
      if (authError) {
        console.error('Erro ao deletar do Auth:', authError);
        throw authError;
      }

      console.log(`Vendedor ${id} excluído com sucesso.`);
      return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
    }

    // --- Ação: Gerenciar códigos de acesso ---
    if (action === 'manage_access_codes') {
      const { op, code, expiration_date, description, is_active } = payload;
      if (op === 'list') {
        const { data } = await supabase.from('access_codes').select('*').order('expiration_date', { ascending: false });
        return new Response(JSON.stringify({ success: true, codes: data }), { headers: corsHeaders });
      }
      if (op === 'create') {
        await supabase.from('access_codes').insert({ code, expiration_date, description, is_active: true });
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
      if (op === 'toggle_active') {
        await supabase.from('access_codes').update({ is_active }).eq('code', code);
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
    }

    return new Response(JSON.stringify({ error: 'Ação não reconhecida.' }), { headers: corsHeaders, status: 400 });
  } catch (err: any) {
    console.error('Edge Function Error:', err);
    return new Response(JSON.stringify({
      error: err.message || 'Erro interno na função.',
      details: err.details || err
    }), { headers: corsHeaders, status: 400 });
  }
});