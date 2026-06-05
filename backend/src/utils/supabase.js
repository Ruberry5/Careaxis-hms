import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || `https://ulsbdnrcoyvibwjddnsy.supabase.co`;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// Only export if key is present, otherwise export a dummy or null
export const supabase = (supabaseUrl && supabaseAnonKey) 
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
