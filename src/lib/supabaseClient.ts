import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://eaeaujqoxiflrspoabci.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhZWF1anFveGlmbHJzcG9hYmNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0NDg1NjEsImV4cCI6MjA4MDAyNDU2MX0.oHMfKeXqRxIOCO5m_QKS1sDjXHaL7a1MU2kGPUyY2xY";

// Create Supabase client with auth handling
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false, // We use custom auth, so disable built-in refresh
    persistSession: false,   // We manage our own sessions in 'user_sessions' table, disable GoTrue persistence
    detectSessionInUrl: false
  }
});

// Create admin client for operations that need service role access
// WARNING: This client is currently using the ANON key, not the SERVICE_ROLE key.
// It will NOT have admin privileges and will be subject to RLS policies associated with the 'anon' role.
// To use real admin privileges, you must provide the SERVICE_ROLE_KEY.
export const supabaseAdmin = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  global: {
    headers: {
      'Authorization': `Bearer ${supabaseKey}`
    }
  }
});
