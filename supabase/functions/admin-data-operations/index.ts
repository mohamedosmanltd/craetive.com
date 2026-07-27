import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey, X-Admin-Token, X-Admin-User-Id',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const adminToken = req.headers.get('X-Admin-Token');
    const adminUserId = req.headers.get('X-Admin-User-Id');

    if (!adminToken || !adminUserId) {
      return new Response(
        JSON.stringify({ error: 'Missing admin credentials' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', adminUserId)
      .eq('is_active', true)
      .maybeSingle();

    if (adminError || !admin) {
      return new Response(
        JSON.stringify({ error: 'Invalid admin credentials' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { table, operation, data, id } = await req.json();

    if (!table || !operation) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    let result;

    if (operation === 'insert') {
      const insertData = {
        ...data,
        created_by_admin: adminUserId,
      };

      if (insertData.compound_id === '') {
        console.log('⚠️ Empty string detected in compound_id, converting to null');
        insertData.compound_id = null;
      }

      result = await supabase.from(table).insert([insertData]).select();
    } else if (operation === 'update') {
      if (!id) {
        return new Response(
          JSON.stringify({ error: 'Missing id for update operation' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      const updateData = {
        ...data,
        updated_by_admin: adminUserId,
      };

      if (updateData.compound_id === '') {
        console.log('⚠️ Empty string detected in compound_id, converting to null');
        updateData.compound_id = null;
      }

      result = await supabase.from(table).update(updateData).eq('id', id).select();
    } else if (operation === 'delete') {
      if (!id) {
        return new Response(
          JSON.stringify({ error: 'Missing id for delete operation' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      result = await supabase.from(table).delete().eq('id', id);
    } else {
      return new Response(
        JSON.stringify({ error: 'Invalid operation' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (result.error) {
      console.error('Database operation error:', result.error);
      return new Response(
        JSON.stringify({ success: false, error: result.error.message, details: result.error }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: true, data: result.data }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error', stack: error.stack }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});