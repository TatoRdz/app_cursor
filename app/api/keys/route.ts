import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Helper function to transform API key data
function transformApiKey(key: any) {
  return {
    id: key.id,
    name: key.name,
    key: key.key,
    type: key.type,
    usage: key.usage || 0,
    createdAt: key.created_at,
  };
}

// GET - Fetch all API keys
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('api_keys')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching API keys:', error);
      return NextResponse.json(
        { error: 'Failed to fetch API keys' },
        { status: 500 }
      );
    }

    // Transform data to match the expected format
    const apiKeys = data.map(transformApiKey);

    return NextResponse.json(apiKeys);
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new API key
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, monthlyLimit } = body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    // Generate a unique API key
    const apiKey = `tvly-${type || 'dev'}-${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

    // Insert into Supabase
    const { data, error } = await supabase
      .from('api_keys')
      .insert({
        name: name.trim(),
        key: apiKey,
        type: type || 'dev',
        usage: 0,
        monthly_limit: monthlyLimit || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating API key:', error);
      return NextResponse.json(
        { error: 'Failed to create API key' },
        { status: 500 }
      );
    }

    // Transform to match expected format
    const newKey = transformApiKey(data);

    return NextResponse.json(newKey, { status: 201 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

