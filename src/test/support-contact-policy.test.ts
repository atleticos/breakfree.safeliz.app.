import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const migration = readFileSync('drizzle/migrations/0047_technical_support_contact_manager_edit.sql', 'utf8');

describe('technical support contact writes', () => {
  it('lets managers, not only administrators, add and change the shared WhatsApp number', () => {
    for (const action of ['INSERT', 'UPDATE'] as const) {
      const statement = migration.split(';').find(sql => sql.includes(`FOR ${action}`));
      expect(statement).toBeDefined();
      expect(statement).toContain('public.ces_sees_all()');
      expect(statement).not.toContain('public.is_ces_admin()');
    }
    expect(migration).toContain('DROP POLICY IF EXISTS "Admin adds support contact"');
    expect(migration).toContain('DROP POLICY IF EXISTS "Admin edits support contact"');
  });
});
