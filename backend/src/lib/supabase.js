const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

const missingVars = [];
if (!supabaseUrl) missingVars.push('SUPABASE_URL');
if (!supabaseServiceRoleKey) missingVars.push('SUPABASE_SERVICE_ROLE_KEY');

const isSupabaseConfigured = missingVars.length === 0;

const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    })
  : null;

function getMissingConfigMessage() {
  return `Supabase database is not configured. Missing environment variable(s): ${missingVars.join(
    ', '
  )}. Set them in backend/.env (local) or Render Environment Variables, and run backend/supabase-schema.sql in Supabase SQL Editor.`;
}

module.exports = {
  supabase,
  isSupabaseConfigured,
  missingVars,
  getMissingConfigMessage
};
