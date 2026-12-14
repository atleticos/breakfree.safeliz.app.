import type { UsageMember } from './coach-stats';

const HOUR = 60 * 60 * 1000;

export function followUpMetrics(members: UsageMember[], now = Date.now()) {
  const known = members.filter(member => {
    const last = member.lastActiveAt ?? member.lastSignInAt;
    return last !== null && Number.isFinite(Date.parse(last));
  });
  const inactive = known.filter(member => now - Date.parse(member.lastActiveAt ?? member.lastSignInAt ?? '') >= 48 * HOUR);
  const active = known.filter(member => now - Date.parse(member.lastActiveAt ?? member.lastSignInAt ?? '') < 48 * HOUR);
  return { active, inactive, unknown: members.length - known.length };
}