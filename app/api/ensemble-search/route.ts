import { NextResponse } from 'next/server';
import { searchAllPlatforms } from '../../../services/ensembleSocialAPI';

// Helper function to get user ID from request headers
function getUserIdFromRequest(request: Request): number | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      // Try to parse as JWT first
      const payload = JSON.parse(atob(token));
      return payload.userId || 1; // Default to user 1 if no userId in payload
    } catch {
      // If not a valid JWT, just check if token exists
      if (token && token.length > 0) {
        return 1; // Default user for testing
      }
      return null;
    }
  }
  
  // For testing purposes, allow requests without auth header
  // In production, you should require authentication
  console.log('No auth header found, allowing request for testing');
  return 1; // Default user for testing
}

export async function POST(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { keyword } = await request.json();
    
    if (!keyword || typeof keyword !== 'string') {
      return NextResponse.json(
        { error: 'Keyword is required' },
        { status: 400 }
      );
    }

    console.log(`Starting ensemble search for keyword: ${keyword}`);
    
    // Search all platforms using your specific APIs
    const results = await searchAllPlatforms(keyword);
    
    console.log('Ensemble search completed:', results);
    
    return NextResponse.json({
      success: true,
      keyword,
      data: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Ensemble search error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to search platforms',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return NextResponse.json(
    { 
      message: 'Ensemble Social API - Use POST method to search',
      endpoints: {
        youtube: '/youtube/search',
        youtubeHashtag: '/youtube/hashtag/search',
        tiktok: '/tt/hashtag/posts',
        instagram: '/instagram/search'
      }
    },
    { status: 200 }
  );
}
