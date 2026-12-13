import type { MetadataRoute } from 'next';
import { ENTREPRISE } from '@/lib/entreprise';

/**
 * Robots (mission 16, partie 5) : tout le site est ouvert, sauf les routes d'API, l'espace client (`/e/<jeton>` :
 * pages privées) et la désinscription (lien signé, jamais indexé).
 *
 * Mission de décembre 2026 (lot 11) : les robots des moteurs et des IA (ChatGPT, Perplexity, Claude, Gemini, Copilot,
 * Apple) sont autorisés EXPLICITEMENT, chacun par son nom, avec les mêmes exclusions : être cité dans leurs réponses
 * est une source de demandes (1 contact sur 2 venu d'une IA a reçu un devis).
 */
export const DISALLOW = ['/api/', '/e/', '/desinscription'];

export const ROBOTS_IA = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'Google-Extended',
  'Googlebot',
  'Bingbot',
  'Applebot',
  'Applebot-Extended',
  'DuckAssistBot',
  'MistralAI-User',
  'CCBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      { userAgent: ROBOTS_IA, allow: '/', disallow: DISALLOW },
    ],
    sitemap: `${ENTREPRISE.site}/sitemap.xml`,
  };
}
