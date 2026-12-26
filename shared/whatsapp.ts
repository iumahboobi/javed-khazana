export const DEFAULT_SHOP_WHATSAPP = '93730989820';

export function whatsappNumber(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().replace(/[\s()+.-]/g, '').replace(/^00/, '');
  return /^[1-9]\d{7,14}$/.test(cleaned) ? cleaned : null;
}

export function whatsappLink(number: string | null, message: string): string {
  return 'https://wa.me/' + (whatsappNumber(number) ?? '') + '?text=' + encodeURIComponent(message);
}
