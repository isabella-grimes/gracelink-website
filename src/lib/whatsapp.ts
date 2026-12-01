/** Build a wa.me link with an optional prefilled message. */
export function waLink(number: string, message?: string): string {
  const digits = number.replace(/\D/g, '');
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}
