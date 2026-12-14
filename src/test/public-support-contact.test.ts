import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { supportWhatsappUrl } from '@/components/ces/support-contact-utils';

const sql = readFileSync('drizzle/migrations/0051_public_support_contact.sql', 'utf8');

describe('public support contact boundary', () => {
  it('exposes only the singleton WhatsApp without opening private table policies', () => {
    expect(sql).toContain('SELECT whatsapp FROM public.technical_support_contact WHERE id = true LIMIT 1');
    expect(sql).toContain("SET search_path = ''");
    expect(sql).toContain('TO anon, authenticated, service_role');
    expect(sql).not.toMatch(/CREATE POLICY|ALTER POLICY|GRANT SELECT/i);
  });
  it('uses the official support number in a valid WhatsApp link', () => {
    expect(supportWhatsappUrl('+34610019941', 'Ayuda')).toBe('https://wa.me/34610019941?text=Ayuda');
  });
});