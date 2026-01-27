
import { createClient } from '@supabase/supabase-js';

// Configuration for Supabase
// Keys should ideally be in .env.local:
// NEXT_PUBLIC_SUPABASE_URL=...
// NEXT_PUBLIC_SUPABASE_ANON_KEY=...

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ikuypskanzofvanfepsc.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ill4hqOlFsm4pqcEHbgfig_Yz6xhL';

export const supabase = createClient(supabaseUrl, supabaseKey);
