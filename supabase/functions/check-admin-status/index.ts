import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Recupera o JWT do usuário autenticado
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ isAdmin: false }), { headers: corsHeaders });
    }

    // Inicializa o Supabase Client com o JWT do usuário
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    // Recupera o usuário autenticado
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ isAdmin: false }), { headers: corsHeaders });
    }

    // Verifica se o user.id está na tabela admin_users
    const { data } = await supabase.from('admin_users').select('id').eq('id', user.id).single();
    if (data && data.id) {
      return new Response(JSON.stringify({ isAdmin: true }), { headers: corsHeaders });
    } else {
      return new Response(JSON.stringify({ isAdmin: false }), { headers: corsHeaders });
    }
  } catch (error) {
    return new Response(JSON.stringify({ isAdmin: false, error: error.message }), { headers: corsHeaders });
  }
}); 