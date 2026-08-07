import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tilobox.com';

  const userAgents = [
    '*',
    // OpenAI
    'GPTBot',
    'ChatGPT-User',
    'OAI-SearchBot',
    // Anthropic / Claude
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    // Google / Gemini
    'Googlebot',
    'Googlebot-Image',
    'Googlebot-News',
    'Googlebot-Video',
    'Google-Extended',
    // Microsoft / Bing
    'Bingbot',
    'MSNBot',
    'BingPreview',
    // Apple / Safari
    'Applebot',
    'Applebot-Extended',
    // DeepSeek
    'DeepSeekBot',
    'DeepSeek-User',
    // Grok / xAI
    'GrokBot',
    'Grok',
    // Other Search & AI
    'PerplexityBot',
    'cohere-ai',
    'DuckDuckBot',
    'Slurp',
    'Baiduspider',
    'YandexBot',
  ];

  return {
    rules: {
      userAgent: userAgents,
      allow: '/',
      disallow: ['/admin/', '/login', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
