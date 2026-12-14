import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const sql = readFileSync('drizzle/migrations/0060_staff_client_body_metrics.sql', 'utf8');
const authorization = sql.split('REVOKE ALL ON FUNCTION')[0] ?? '';
describe('staff client progress permissions', () => {
  it('allows managers without granting the controller all-client write access', () => {
    expect(authorization).toContain('public.ces_sees_all()');
    expect(authorization).not.toContain('ces_is_controller');
    expect(authorization).not.toContain('ces_sees_trainer');
  });
  it('requires consultants to be assigned to the target client', () => {
    expect(authorization).toContain('m.user_id=p_member');
    expect(authorization).toContain("m.trainer_id=auth.uid() AND (me.position='consultor' OR 'consultor'=ANY(me.extra_positions))");
  });
  it('requires assistants to share the assigned consultant country', () => {
    expect(authorization).toContain("me.position='asistente' OR 'asistente'=ANY(me.extra_positions)");
    expect(authorization).toContain('me.country IS NOT NULL AND me.country=trainer.country');
    expect(authorization).toContain("trainer.position='consultor' OR 'consultor'=ANY(trainer.extra_positions)");
  });
  it('updates the existing dated entry without deleting prior measurements', () => {
    expect(sql).toContain('user_id=p_member AND metric=metric_key AND measured_on=p_date');
    expect(sql).toContain('WHERE id=entry_id AND user_id=p_member');
    expect(sql).not.toContain('DELETE FROM');
  });
});