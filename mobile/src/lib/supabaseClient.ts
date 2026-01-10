import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://eaeaujqoxiflrspoabci.supabase.co';

const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhZWF1anFveGlmbHJzcG9hYmNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0NDg1NjEsImV4cCI6MjA4MDAyNDU2MX0.oHMfKeXqRxIOCO5m_QKS1sDjXHaL7a1MU2kGPUyY2xY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
