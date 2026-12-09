/** Romanian plural: 1 invitat / 2 invitați / 20 de invitați. */
export function plural(n: number, one: string, few: string): string {
  if (n === 1) return `${n} ${one}`;
  const last2 = n % 100;
  return n === 0 || (last2 > 0 && last2 < 20) ? `${n} ${few}` : `${n} de ${few}`;
}
