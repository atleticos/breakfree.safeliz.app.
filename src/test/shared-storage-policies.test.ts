import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const migration = readFileSync('drizzle/migrations/0048_owner_bound_shared_media_reads.sql', 'utf8');
const server = readFileSync('src/lib/shared-media.functions.ts', 'utf8');

function policy(name: string) {
  const statement = migration.split(';').find(sql => sql.includes(`CREATE POLICY ${name}`));
  expect(statement).toBeDefined();
  return statement!;
}

describe('shared storage reads are owner-bound', () => {
  for (const [name, bucket] of [['exercise_images_read', 'exercise-images'], ['program_resources_read', 'program-resources']] as const) {
    it(`${name} only lets owners or staff read directly`, () => {
      const sql = policy(name);
      expect(sql).toContain(`bucket_id = '${bucket}'`);
      expect(sql).toContain('owner_id = (select auth.uid()::text)');
      expect(sql).toContain('public.ces_is_staff()');
      expect(sql).not.toContain('EXISTS');
    });
  }
  it('members get signed links only for published files after signing in', () => {
    expect(server).toContain('requireSupabaseAuth');
    expect(server).toContain(".eq('archived', false)");
    expect(server).toContain('permitted = paths.filter(p => allowed.has(p))');
  });
});
