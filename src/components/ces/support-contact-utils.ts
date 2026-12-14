export function normalizeSupportPhone(value: string): string {
  const phone = value.trim().replace(/[\s()-]/g, '');
  if (phone === '') return '';
  if (!/^\+[1-9][0-9]{6,14}$/.test(phone)) throw new Error('Introduce un número válido con prefijo internacional.');
  return phone;
}

export function supportWhatsappUrl(phone: string, message: string): string | null {
  if (!/^\+[1-9][0-9]{6,14}$/.test(phone)) return null;
  return `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(message)}`;
}