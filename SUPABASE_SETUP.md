# Supabase Setup Guide

This guide will help you connect your API keys CRUD application to Supabase.

## Step 1: Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in your project details:
   - Name your project
   - Set a database password (save this securely!)
   - Choose a region close to you
5. Wait for the project to be created (takes a few minutes)

## Step 2: Set Up the Database Schema

1. In your Supabase project dashboard, go to the **SQL Editor**
2. Click "New Query"
3. Copy and paste the contents of `supabase-schema.sql` into the editor
4. Click "Run" to execute the SQL
5. Verify the table was created by going to **Table Editor** - you should see the `api_keys` table

## Step 3: Get Your API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. You'll find:
   - **Project URL** (under "Project URL")
   - **anon/public key** (under "Project API keys" → "anon public")

## Step 4: Configure Environment Variables

1. Create a `.env.local` file in the root of your project (if it doesn't exist)
2. Add the following variables with your **actual** Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**⚠️ IMPORTANT:** 
- Replace the entire URL with your actual Project URL from Step 3
- Replace the entire anon key with your actual anon public key from Step 3
- The URL must start with `https://` and end with `.supabase.co`
- The anon key is a long JWT token (starts with `eyJ...`)
- **DO NOT** use placeholder text like `your_project_url` or `your_anon_key` - these will cause errors!

**Important:** 
- Never commit `.env.local` to version control
- The `.env.local` file is already in `.gitignore`

## Step 5: Test the Connection

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to your dashboard and try creating an API key
3. Check your Supabase dashboard → **Table Editor** → `api_keys` to see if the data was saved

## Troubleshooting

### Error: "Please replace the placeholder values..."
**This means your `.env.local` file still has placeholder text instead of real credentials.**

**Fix:**
1. Open your `.env.local` file
2. Make sure the values are your **actual** Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL` should be: `https://xxxxx.supabase.co` (your real project URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` should be: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (your real anon key)
3. Remove any text like `your_project_url`, `your_anon_key`, or similar placeholders
4. Restart your development server: `npm run dev`

**How to get your credentials:**
- Go to [https://app.supabase.com](https://app.supabase.com)
- Select your project
- Go to **Settings** → **API**
- Copy the **Project URL** (looks like `https://abcdefghijklmnop.supabase.co`)
- Copy the **anon public** key (long JWT token starting with `eyJ`)

### Error: "Missing Supabase environment variables"
- Make sure your `.env.local` file exists and has the correct variable names
- Restart your development server after adding environment variables

### Error: "Invalid Supabase URL: Must be a valid HTTP or HTTPS URL"
- Check that your `NEXT_PUBLIC_SUPABASE_URL` starts with `https://`
- Make sure there are no extra spaces or quotes around the URL
- The URL should look like: `https://xxxxx.supabase.co`

### Error: "Failed to fetch API keys"
- Check that the `api_keys` table exists in your Supabase project
- Verify your API credentials are correct
- Check the Supabase dashboard logs for any errors

### Row Level Security (RLS) Issues
- The schema includes RLS policies that allow all operations
- If you need to restrict access, modify the policies in the Supabase dashboard
- Go to **Authentication** → **Policies** to customize access

## Database Schema

The `api_keys` table has the following structure:

- `id` (UUID) - Primary key, auto-generated
- `name` (TEXT) - Name of the API key
- `key` (TEXT) - The actual API key (unique)
- `type` (TEXT) - Either 'dev' or 'prod'
- `usage` (INTEGER) - Current usage count (default: 0)
- `monthly_limit` (INTEGER) - Optional monthly usage limit
- `created_at` (TIMESTAMP) - Auto-generated creation timestamp
- `updated_at` (TIMESTAMP) - Auto-updated on changes

## Next Steps

- Consider adding authentication to restrict access to API keys
- Set up proper RLS policies based on your user authentication
- Add indexes for better query performance (already included in the schema)
- Consider adding soft deletes instead of hard deletes

