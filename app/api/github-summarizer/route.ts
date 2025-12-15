import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getStrictSummarizeRepoChain } from './chain';

// POST - Validate an API key by checking if it exists in the database
export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get('x-api-key');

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

    // Get GitHub link from request body
    let body;
    try {
      body = await request.json();
    } catch (bodyError) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }

    const { githubLink } = body;

    if (!githubLink || typeof githubLink !== 'string') {
      return NextResponse.json(
        { error: 'githubLink is required in request body' },
        { status: 400 }
      );
    }

    // Fetch README content from GitHub
    const readmeContent = await getReadmeContentFromRepoUrl(githubLink);

    if (!readmeContent) {
      return NextResponse.json(
        { error: 'Could not fetch README from the provided GitHub repository' },
        { status: 404 }
      );
    }

    // Generate summary using LangChain
    try {
      const summarizeChain = getStrictSummarizeRepoChain();
      const summaryResult = await summarizeChain(readmeContent);

      // API key found and is valid, README fetched and summarized successfully
      return NextResponse.json({ 
        message: "Api Key validated successfully",
        summary: summaryResult.summary,
        coll_facts: summaryResult.coll_facts
      });
    } catch (apiError: any) {
      console.error('Error generating summary:', apiError);
      
      // Handle specific API errors
      if (apiError?.status === 429 || apiError?.name === 'InsufficientQuotaError') {
        return NextResponse.json(
          { 
            error: 'API quota exceeded. Please check your account limits.',
            details: 'You exceeded your current quota. Please check your API limits.'
          },
          { status: 429 }
        );
      }
      
      if (apiError?.status === 401 || apiError?.name === 'AuthenticationError') {
        return NextResponse.json(
          { 
            error: 'API key is invalid or expired.',
            details: 'Please check your GROQ_API_KEY in .env.local. Get a free key at https://console.groq.com/'
          },
          { status: 401 }
        );
      }

      // Generic API error
      return NextResponse.json(
        { 
          error: 'Error generating summary',
          details: apiError?.message || 'Unknown error'
        },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error('Error in API endpoint:', error);
    return NextResponse.json(
      { valid: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Fetches the README.md content from a given GitHub repository URL.
 * Expects url in the form: https://github.com/{owner}/{repo}
 * Returns the raw README.md content as a string, or null on error/not found.
 */
async function getReadmeContentFromRepoUrl(githubLink: string): Promise<string | null> {
  if (!githubLink || typeof githubLink !== 'string') {
    return null;
  }

  try {
    // Parse to get owner and repo
    // e.g., https://github.com/octocat/Hello-World
    const match = githubLink.match(/^https:\/\/github\.com\/([^\/]+)\/([^\/]+)(\/.*)?$/);
    if (!match) {
      return null;
    }
    const owner = match[1];
    const repo = match[2];

    // Call GitHub API to get the README info (so we honor casing, etc.)
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/readme`;

    const res = await fetch(apiUrl, {
      headers: {
        Accept: 'application/vnd.github.v3.raw'
      }
    });

    if (!res.ok) {
      // README not found or repo doesn't exist
      return null;
    }
    
    const readmeContent = await res.text();
    return readmeContent;
  } catch (err) {
    console.error('Error fetching repo README:', err);
    return null;
  }
}
