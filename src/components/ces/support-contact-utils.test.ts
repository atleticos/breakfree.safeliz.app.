import { describe, expect, it } from 'vitest';
import { normalizeSupportPhone, supportWhatsappUrl } from './support-contact-utils';

describe('technical support WhatsApp', () => {
  it('normalizes international numbers', () => {
    expect(normalizeSupportPhone('+34 (612) 345-678')).toBe('+34612345678');
  });
  it('rejects numbers without country prefix', () => {
    expect(() => normalizeSupportPhone('612345678')).toThrow();
  });
  it('allows removal without inventing a contact', () => {
    expect(normalizeSupportPhone('')).toBe('');
    expect(supportWhatsappUrl('', 'Consulta técnica')).toBeNull();
  });
  it('links to the configured number with an encoded message', () => {
    expect(supportWhatsappUrl('+34612345678', 'Consulta técnica')).toBe('https://wa.me/34612345678?text=Consulta%20t%C3%A9cnica');
  });
});