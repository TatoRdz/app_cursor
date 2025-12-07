import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.'
  );
}

// Check for placeholder values
if (
  supabaseUrl.includes('your_project_url') ||
  supabaseUrl.includes('your-project-url') ||
  supabaseAnonKey.includes('your_anon_key') ||
  supabaseAnonKey.includes('your-anon-key')
) {
  throw new Error(
    'Please replace the placeholder values in your .env.local file with your actual Supabase credentials.\n' +
      'Get your credentials from: https://app.supabase.com → Your Project → Settings → API\n' +
      'The URL should look like: https://xxxxx.supabase.co\n' +
      'See SUPABASE_SETUP.md for detailed instructions.'
  );
}

// Validate URL format
try {
  const url = new URL(supabaseUrl);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('URL must use HTTP or HTTPS protocol');
  }
} catch (error) {
  throw new Error(
    `Invalid Supabase URL: "${supabaseUrl}". Must be a valid HTTP or HTTPS URL.\n` +
      'Please check your NEXT_PUBLIC_SUPABASE_URL in .env.local.\n' +
      'It should look like: https://xxxxx.supabase.co'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

