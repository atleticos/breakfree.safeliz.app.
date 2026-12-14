import type { FoodEntry } from './model';
export type CatalogFood = Omit<FoodEntry, 'id' | 'meal'> & { image?: string | undefined; brand?: string | undefined; barcode?: string | undefined; quantity?: string | undefined; stores?: string | undefined; ingredientsText?: string | undefined; allergens?: string[] | undefined; nutriments?: Record<string, number | string | undefined> | undefined };
export type CatalogProduct = { code?: string; product_name?: string; brands?: string; quantity?: string; stores?: string; ingredients_text?: string; allergens_tags?: string[]; image_front_url?: string; image_front_small_url?: string; nutriments?: Record<string, number | string | undefined> };
export const catalogCountries: Record<string, { tag: string; name: string; stores: string[] }> = {
 US: { tag: 'united-states', name: 'Estados Unidos', stores: ['Walmart', 'Target', 'Kroger', 'Costco', 'Whole Foods'] },
 AU: { tag: 'australia', name: 'Australia', stores: ['Woolworths', 'Coles', 'Aldi', 'IGA'] },
 ES: { tag: 'spain', name: 'España', stores: ['Mercadona', 'Carrefour', 'Lidl', 'Alcampo', 'Eroski', 'Dia'] },
 PT: { tag: 'portugal', name: 'Portugal', stores: ['Continente', 'Pingo Doce', 'Lidl', 'Auchan', 'Intermarché'] },
 FR: { tag: 'france', name: 'Francia', stores: ['Carrefour', 'E.Leclerc', 'Auchan', 'Intermarché', 'Lidl'] },
 MX: { tag: 'mexico', name: 'México', stores: ['Walmart', 'Soriana', 'Chedraui', 'Bodega Aurrera', 'Costco'] },
};
export function nutrientValue(values: CatalogFood['nutriments'], key: string): number | undefined {
 const raw = values?.[`${key}_100g`];
 if (raw === undefined || raw === null || raw === '') return undefined;
 const n = Number(raw); return Number.isFinite(n) && n >= 0 ? n : undefined;
}
export function catalogFood(item: CatalogProduct): CatalogFood | null {
 const n = item.nutriments;
 const kcal = nutrientValue(n, 'energy-kcal') ?? (nutrientValue(n, 'energy') === undefined ? undefined : Number(n?.['energy_100g']) / 4.184);
 const protein = nutrientValue(n, 'proteins'), carbs = nutrientValue(n, 'carbohydrates'), fat = nutrientValue(n, 'fat');
 if (!item.product_name?.trim() || kcal === undefined || protein === undefined || carbs === undefined || fat === undefined) return null;
 return { name: item.product_name, grams: 100, kcal, protein, carbs, fat, source: 'barcode', barcode: item.code, brand: item.brands, quantity: item.quantity, image: item.image_front_url ?? item.image_front_small_url, stores: item.stores, ingredientsText: item.ingredients_text, allergens: item.allergens_tags, nutriments: n };
}
export function catalogSearchUrl(query: string, page: number, country?: string, store = '', language = 'es') {
 const params = new URLSearchParams({ search_terms: query.trim(), search_simple: '1', action: 'process', json: '1', page: String(page), page_size: '50', lc: language, sort_by: 'unique_scans_n', fields: 'code,product_name,brands,quantity,stores,ingredients_text,allergens_tags,nutriments,image_front_url,image_front_small_url' });
 let index = 0;
 if (country && catalogCountries[country]) {
  params.set(`tagtype_${index}`, 'countries'); params.set(`tag_contains_${index}`, 'contains'); params.set(`tag_${index}`, `en:${catalogCountries[country].tag}`); index++;
 }
 if (store) { params.set(`tagtype_${index}`, 'stores'); params.set(`tag_contains_${index}`, 'contains'); params.set(`tag_${index}`, store); }
 return `https://world.openfoodfacts.org/cgi/search.pl?${params}`;
}
export const extraNutrients = [
 ['sugars', 'Azúcares', 'g', 1], ['fiber', 'Fibra', 'g', 1], ['saturated-fat', 'Grasas saturadas', 'g', 1], ['salt', 'Sal', 'g', 1],
 ['sodium', 'Sodio', 'mg', 1000], ['calcium', 'Calcio', 'mg', 1000], ['iron', 'Hierro', 'mg', 1000], ['magnesium', 'Magnesio', 'mg', 1000], ['potassium', 'Potasio', 'mg', 1000], ['zinc', 'Zinc', 'mg', 1000],
 ['vitamin-a', 'Vitamina A', 'µg', 1000000], ['vitamin-c', 'Vitamina C', 'mg', 1000], ['vitamin-d', 'Vitamina D', 'µg', 1000000], ['vitamin-e', 'Vitamina E', 'mg', 1000], ['vitamin-b12', 'Vitamina B12', 'µg', 1000000],
] as const;
