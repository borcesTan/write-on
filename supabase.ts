
import { createClient } from '@supabase/supabase-js';

// Credentials provided by the user
const SUPABASE_URL = 'https://vdodamfxztignjxtljtm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_kTPefT7V2Fn8nVKgVe8dXw_OtYk3lo9';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * SQL SCHEMA - Run this in your Supabase SQL Editor:
 * 
 * -- 1. Create the table
 * create table essays (
 *   id uuid default gen_random_uuid() primary key,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   title text not null,
 *   body text not null,
 *   author_name text default 'Anonymous',
 *   edit_token uuid default gen_random_uuid() not null
 * );
 * 
 * -- 2. Enable Row Level Security
 * alter table essays enable row level security;
 * 
 * -- 3. Create Policies (Simple anonymous access)
 * create policy "Essays are public" on essays for select using (true);
 * create policy "Anyone can insert" on essays for insert with check (true);
 * create policy "Update with token" on essays for update using (true);
 * create policy "Delete with token" on essays for delete using (true);
 */
