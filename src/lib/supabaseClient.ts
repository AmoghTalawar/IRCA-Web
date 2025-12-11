import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://eaeaujqoxiflrspoabci.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhZWF1anFveGlmbHJzcG9hYmNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0NDg1NjEsImV4cCI6MjA4MDAyNDU2MX0.oHMfKeXqRxIOCO5m_QKS1sDjXHaL7a1MU2kGPUyY2xY";

export const supabase = createClient(supabaseUrl, supabaseKey);
