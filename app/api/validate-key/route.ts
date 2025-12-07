import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST - Validate an API key by checking if it exists in the database
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey } = body;

    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim() === '') {
      return NextResponse.json(
        { valid: false, error: 'API key is required' },
        { status: 400 }
      );
    }

    // Query the database to check if the exact API key exists
    const { data, error } = await supabase
      .from('api_keys')
      .select('id, name, key, type')
      .eq('key', apiKey.trim())
      .single();

    if (error || !data) {
      // API key not found in database
      return NextResponse.json({ valid: false });
    }

    // API key found and is valid
    return NextResponse.json({ 
      valid: true,
      key: {
        id: data.id,
        name: data.name,
        type: data.type,
      }
    });
  } catch (error) {
    console.error('Error validating API key:', error);
    return NextResponse.json(
      { valid: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

