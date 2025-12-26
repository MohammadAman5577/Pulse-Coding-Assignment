import axios from 'axios';
import * as cheerio from 'cheerio';
import type { Review, ScraperResult } from './types';

export async function scrapeG2Reviews(url: string, maxReviews = 10): Promise<ScraperResult> {
  try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none',
          'Sec-Fetch-User': '?1',
          'sec-ch-ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
          'sec-ch-ua-mobile': '?0',
          'sec-ch-ua-platform': '"Windows"',
          'Cache-Control': 'max-age=0',
        },
        timeout: 20000,
        maxRedirects: 5,
        validateStatus: (status) => status < 500,
      });

    const $ = cheerio.load(response.data);
    const reviews: Review[] = [];

    $('.paper.paper--white.paper--box').each((index, element) => {
      if (index >= maxReviews) return false;

      const $element = $(element);
      
      const author = $element.find('.mt-4th').first().text().trim() || 
                     $element.find('[itemprop="author"]').text().trim() ||
                     'Anonymous';
      
      const ratingElement = $element.find('.stars').attr('class') || 
                           $element.find('[class*="stars"]').attr('class') ||
                           '';
      const ratingMatch = ratingElement.match(/stars-(\d+)/);
      const rating = ratingMatch ? parseInt(ratingMatch[1]) / 2 : 0;
      
      const title = $element.find('.mt-4th.fw-semibold').text().trim() ||
                   $element.find('h3').text().trim() ||
                   $element.find('[itemprop="name"]').text().trim();
      
      const content = $element.find('.formatted-text').text().trim() ||
                     $element.find('[itemprop="reviewBody"]').text().trim() ||
                     $element.find('p').first().text().trim();
      
      const date = $element.find('time').text().trim() ||
                  $element.find('[itemprop="datePublished"]').attr('content') ||
                  '';

      const verified = $element.find('.verified').length > 0 ||
                      $element.text().includes('Verified') ||
                      $element.text().includes('verified');

      if (content && content.length > 10) {
        reviews.push({
          author,
          rating,
          title: title || undefined,
          content,
          date: date || undefined,
          verified,
        });
      }
    });

    return {
      success: true,
      data: reviews,
      totalReviews: reviews.length,
      source: 'g2',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to scrape G2 reviews',
      source: 'g2',
    };
  }
}
