import { createFileRoute } from '@tanstack/react-router';

// Proxies the public Open Food Facts catalog: the legacy search endpoint is often unavailable
// and the newer search service does not allow browser (CORS) requests.
const FIELDS = 'code,product_name,brands,quantity,stores,ingredients_text,allergens_tags,nutriments,image_front_url,image_front_small_url';
const join = (v: unknown) => (Array.isArray(v) ? v.join(', ') : typeof v === 'string' ? v : undefined);

export const Route = createFileRoute('/api/food-search')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const p = new URL(request.url).searchParams;
        const terms = (p.get('search_terms') ?? '').trim().slice(0, 120).replace(/["\\:()]/g, ' ');
        if (!terms) return Response.json({ count: 0, products: [] });
        const page = Math.max(1, Math.min(200, Number(p.get('page')) || 1));
        const lang = /^[a-z]{2}$/.test(p.get('lc') ?? '') ? p.get('lc')! : 'es';
        const filters: string[] = [];
        for (let i = 0; i < 2; i++) {
          const type = p.get(`tagtype_${i}`), tag = (p.get(`tag_${i}`) ?? '').replace(/["\\]/g, '');
          if (type === 'countries' && tag) filters.push(`countries_tags:"${tag}"`);
          if (type === 'stores' && tag) filters.push(`stores:"${tag}"`);
        }
        const q = new URLSearchParams({ q: [terms, ...filters].join(' '), page: String(page), page_size: '50', langs: `${lang},en`, sort_by: '-unique_scans_n', fields: FIELDS });
        try {
          const res = await fetch(`https://search.openfoodfacts.org/search?${q}`, { signal: AbortSignal.timeout(15000) });
          if (!res.ok) throw new Error(String(res.status));
          const data = (await res.json()) as { count?: number; hits?: Record<string, unknown>[] };
          const products = (data.hits ?? []).map(h => ({ ...h, brands: join(h['brands']), stores: join(h['stores']) }));
          return Response.json({ count: data.count ?? products.length, products }, { headers: { 'cache-control': 'public, max-age=600' } });
        } catch {
          return Response.json({ error: 'unavailable' }, { status: 502 });
        }
      },
    },
  },
});
