export type ConsultantAccess = {
  callerRole: string | null;
  isController: boolean;
  seesAll: boolean;
  targetRole: string | null;
  targetPosition: string | null;
  isAssistant?: boolean;
  callerId?: string;
  targetId?: string;
  callerCountry?: string | null;
  targetCountry?: string | null;
  targetExtras?: string[];
};

export function canManageConsultant(access: ConsultantAccess) {
  const assistantScope = access.isAssistant === true
    && !!access.callerId && !!access.targetId && access.callerId !== access.targetId
    && !!access.callerCountry && access.callerCountry === access.targetCountry
    && !(access.targetExtras ?? []).some(p => p !== 'consultor');
  return (access.callerRole === 'staff' || access.callerRole === 'admin')
    && (access.isController || access.seesAll || assistantScope)
    && access.targetRole === 'staff'
    && access.targetPosition === 'consultor';
}

export function canChangeConsultantCountry(globalAccess: boolean, current: string | null, requested: string) {
  return globalAccess || (!!current && requested === current);
}
