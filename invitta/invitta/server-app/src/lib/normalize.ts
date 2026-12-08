/** Name comparison key: trims the ends, ignores case and diacritics ("  Ștefan Rădulescu " = "stefan radulescu"). */
export function normalizeName(name: string): string {
  return name.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
}
