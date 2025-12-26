import { NextRequest, NextResponse } from 'next/server';
import { scrapeG2Reviews } from '@/lib/scrapers/g2-scraper';
import { scrapeCapterraReviews } from '@/lib/scrapers/capterra-scraper';

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(ip);

  if (!limit || now > limit.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
    return true;
  }

  if (limit.count >= 10) {
    return false;
  }

  limit.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { url, maxReviews = 10 } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'Valid URL is required' },
        { status: 400 }
      );
    }

    let result;
    if (url.includes('g2.com')) {
      result = await scrapeG2Reviews(url, maxReviews);
    } else if (url.includes('capterra.com')) {
      result = await scrapeCapterraReviews(url, maxReviews);
    } else {
      return NextResponse.json(
        { error: 'URL must be from G2.com or Capterra.com' },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      },
      { status: 500 }
    );
  }
}
