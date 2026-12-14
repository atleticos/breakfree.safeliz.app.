import { describe, expect, it } from 'vitest';
import { firstName, matchesPerson } from '@/components/ces/person-search';
describe('matchesPerson', () => {
  it('finds by email', () => expect(matchesPerson('abel@mail.com', 'Abel Garí Berges', 'abel@mail.com')).toBe(true));
  it('finds by first name', () => expect(matchesPerson('abel', 'Abel Garí Berges', null)).toBe(true));
  it('finds by last name without accent', () => expect(matchesPerson('gari', 'Abel Garí Berges', null)).toBe(true));
  it('finds by first and last name together', () => expect(matchesPerson('abel berges', 'Abel Garí Berges', null)).toBe(true));
  it('rejects non-matching', () => expect(matchesPerson('maria', 'Abel Garí Berges', 'abel@mail.com')).toBe(false));
});
describe('firstName', () => {
  it('keeps only the first name', () => expect(firstName('Quincybeth Maldonado Ruiz')).toBe('Quincybeth'));
  it('ignores surrounding spaces', () => expect(firstName('  Cari  Costa')).toBe('Cari'));
  it('handles a missing name', () => expect(firstName(null)).toBe(''));
});
