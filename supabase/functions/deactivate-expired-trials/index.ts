import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  // Busca usuários com trial expirado
  const { data: expiredUsers } = await supabase
    .from('users')
    .select('cpf, trial_ends_at')
    .eq('status', 'active_trial')
    .lte('trial_ends_at', new Date().toISOString());

  if (expiredUsers && expiredUsers.length > 0) {
    for (const user of expiredUsers) {
      // Chama a função admin-actions para inativar o usuário
      await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/admin-actions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'deactivate_user',
          payload: { cpf: user.cpf },
        }),
      });
    }
  }

  return new Response(JSON.stringify({ success: true, processed: expiredUsers?.length || 0 }), {
    headers: { 'Content-Type': 'application/json' },
  });
}); 