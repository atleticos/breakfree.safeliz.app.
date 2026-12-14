import { describe, it, expect } from 'vitest';
import { weeklyNutrition } from '../components/ces/weekly-nutrition-data';
import { addCustomShopItem, addMissingShopItems, parseShopping, toggleShopItem, weekFromDayKey } from '../components/ces/shopping-list';
import { translate } from '../components/ces/translations';
import { loopWeekScroll } from '../components/ces/nutrition-week-carousel';

describe('Weekly nutrition guide', () => {
  it('loops the week strip in both directions without changing the displayed order', () => {
    expect(loopWeekScroll(1100)).toBe(1560);
    expect(loopWeekScroll(1700)).toBe(1240);
    expect(loopWeekScroll(1380)).toBe(1380);
    expect(loopWeekScroll(1700) % 460).toBe(1700 % 460);
  });
  it('covers the ten weeks with three tips and a shopping list each', () => {
    expect(weeklyNutrition.map(w => w.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const w of weeklyNutrition) { expect(w.tips).toHaveLength(3); expect(w.items.length).toBeGreaterThan(0); expect(new Set(w.items).size).toBe(w.items.length); }
  });
  it('warns before the fasting weeks', () => {
    for (const week of [4, 5]) expect(weeklyNutrition.find(w => w.week === week)?.caution).toMatch(/médico/);
  });
  it('opens on the week of the selected day', () => {
    expect(weekFromDayKey('w3-d2')).toBe(3); expect(weekFromDayKey('w10-d7')).toBe(10);
    expect(weekFromDayKey(undefined)).toBe(1); expect(weekFromDayKey('w11-d1')).toBe(1);
  });
  it('ticks products without duplicating or losing the rest of the list', () => {
    let n = 0; const id = () => `id-${++n}`;
    const own = [{ id: 'x', name: 'Leche', checked: false }];
    const bought = toggleShopItem(own, 'Lentejas', id);
    expect(bought).toEqual([own[0], { id: 'id-1', name: 'Lentejas', checked: true }]);
    expect(toggleShopItem(bought, 'Lentejas', id)[1]?.checked).toBe(false);
    const all = addMissingShopItems(bought, ['Lentejas', 'Garbanzos'], id);
    expect(all.map(i => [i.name, i.checked])).toEqual([['Leche', false], ['Lentejas', true], ['Garbanzos', false]]);
    expect(addMissingShopItems(all, ['Lentejas', 'Garbanzos'], id)).toHaveLength(3);
  });
  it('ignores a damaged saved list', () => { expect(parseShopping('{oops')).toEqual([]); expect(parseShopping('[{"id":1}]')).toEqual([]); });
  it('adds multiple custom products with their quantities and preserves purchased items', () => {
    const original = [{ id: 'base', name: 'Lentejas', checked: true }];
    const first = addCustomShopItem(original, '  Manzanas · 2 kg  ', () => 'extra-1');
    const next = addCustomShopItem(first, 'Arroz · 1 paquete', () => 'extra-2');
    expect(next).toEqual([...original, { id: 'extra-1', name: 'Manzanas · 2 kg', checked: false }, { id: 'extra-2', name: 'Arroz · 1 paquete', checked: false }]);
    expect(addCustomShopItem(next, '  ', () => 'unused')).toBe(next);
    expect(addCustomShopItem(next, 'manzanas · 2 kg', () => 'duplicate')).toBe(next);
  });
  it('has every text in English, French and Portuguese', () => {
    const texts = weeklyNutrition.flatMap(w => [w.title, w.focus, ...w.tips, ...w.items, ...(w.caution ? [w.caution] : [])]);
    for (const lang of ['en', 'fr', 'pt'] as const) for (const text of texts) {
      const out = translate(text, lang);
      if (out === text) expect(['Fase final', 'Frutas variadas', 'Pepinos', 'Frutos secos', 'Hibisco', 'Canela', 'Curcuma', 'Hibiscus', 'Phase 1 · Transition']).toContain(out);
    }
  });
});
