
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// This function is intended to be run ONCE to create the admin user.
// It uses the Service Role Key which is available in the Edge Function environment.

serve(async (req) => {
  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const email = 'Beguerra88@gmail.com';
    const password = 'Bolanike15@';

    console.log(`Creating user ${email}...`);

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: { role: 'admin' }
    });

    if (error) {
      console.error('Error creating user:', error);
      return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }

    console.log('User created successfully:', data);
    return new Response(JSON.stringify({ message: 'User created successfully', user: data.user }), { status: 200 });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
})
