// Lista de compras del dispositivo, compartida por el diario, las herramientas flotantes y la guía semanal.
export type ShopItem = { id: string; name: string; checked: boolean };
export const SHOPPING_EVENT = 'breakfree:shopping-changed';
export const shoppingKey = (userId: string) => `ces-shopping:${userId}`;

export function parseShopping(raw: string | null): ShopItem[] {
  try {
    const saved: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((i): i is ShopItem => typeof i?.id === 'string' && typeof i?.name === 'string' && typeof i?.checked === 'boolean');
  } catch { return []; }
}

/** Marca o desmarca un producto; si aún no estaba en la lista, entra ya como comprado. */
export function toggleShopItem(items: ShopItem[], name: string, newId: () => string): ShopItem[] {
  if (items.some(i => i.name === name)) return items.map(i => i.name === name ? { ...i, checked: !i.checked } : i);
  return [...items, { id: newId(), name, checked: true }];
}

/** Añade solo los productos que faltan, sin duplicar ni tocar los ya marcados. */
export function addMissingShopItems(items: ShopItem[], names: readonly string[], newId: () => string): ShopItem[] {
  const next = [...items];
  for (const name of names) if (!next.some(i => i.name === name)) next.push({ id: newId(), name, checked: false });
  return next;
}

/** Texto libre: conserva cantidades, ignora vacíos y no duplica productos existentes. */
export function addCustomShopItem(items: ShopItem[], draft: string, newId: () => string): ShopItem[] {
  const name = draft.trim();
  if (!name || items.some(i => i.name.toLocaleLowerCase() === name.toLocaleLowerCase())) return items;
  return [...items, { id: newId(), name, checked: false }];
}

export function weekFromDayKey(key: string | undefined): number {
  const week = Number(/^w(\d+)-d\d+$/.exec(key ?? '')?.[1]);
  return Number.isInteger(week) && week >= 1 && week <= 10 ? week : 1;
}
