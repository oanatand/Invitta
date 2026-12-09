/** A strong password: at least 8 characters with an uppercase letter, a lowercase letter and a digit, and not easy to guess. */
export const PASSWORD_RULE_MESSAGE = "Parola trebuie să aibă cel puțin 8 caractere, o literă mare, o literă mică și o cifră sau un caracter special.";

const WORDS = new Set((
  "parola parole password pass pwd test testare admin user root guest login welcome hello hallo qwerty qwertz azerty asdf asdfgh zxcv zxcvbn " +
  "abc abcd secret secure master superman batman dragon monkey football soccer love iloveyou sunshine princess shadow letmein trustno " +
  "invitta invitatie invitatii nunta nunti iubire iubit iubita casa acasa romania bucuresti cluj timisoara iasi brasov mireasa mire " +
  "familia parinti copii mama tata ana maria ioana elena andrei mihai alex alexandru andreea cristina daniel stefan vlad paul radu " +
  "ion george gabriel adrian bogdan marius florin diana laura mara ioan vasile ionut denis david sorin dan teo tudor " +
  "vara iarna toamna primavara ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie " +
  "luni marti miercuri joi vineri sambata duminica ziua noapte soare luna stea cer mare munte flori floare " +
  "salut buna seara noroc fericire dragoste viata lume prieten prietena cont contul email mail site web app demo " +
  "new old my the and you me we it no yes ok one two three four five six seven eight nine ten una doua trei patru cinci sase sapte opt noua zece " +
  "romana romanesc foto fotografie muzica nasi nas" ).split(" "));

const COMMON = new Set([
  "12345678", "123456789", "1234567890", "password", "password1", "passw0rd", "qwerty123", "qwertyuiop", "iloveyou", "11111111", "00000000",
  "abc12345", "welcome1", "letmein1", "admin123", "administrator", "monkey123", "dragon123", "football1",
]);

/** Letters only, in lower case, with the usual look-alike swaps undone (P@r0la → parola). */
function letterCore(p: string, swapLookAlikes: boolean): string {
  const swaps: Record<string, string> = { "@": "a", "4": "a", "0": "o", "1": "i", "!": "i", "|": "l", "3": "e", "$": "s", "5": "s", "7": "t" };
  // Digits and symbols at the end are just padding ("Parola123#"), so they are not turned into letters.
  const body = swapLookAlikes ? p.replace(/[^\p{L}]+$/u, "") : p;
  return body
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split("")
    .map((ch) => (swapLookAlikes ? swaps[ch] ?? ch : ch))
    .filter((ch) => /[a-z]/.test(ch))
    .join("");
}

/** True when the whole string is made of one or more of the common words (partea "Parola" + "Test"). */
function isMadeOfWords(core: string): boolean {
  const n = core.length;
  if (n === 0) return false;
  const ok: boolean[] = new Array(n + 1).fill(false);
  ok[0] = true;
  for (let i = 1; i <= n; i++) {
    for (let j = Math.max(0, i - 12); j < i; j++) {
      if (ok[j] && i - j >= 2 && WORDS.has(core.slice(j, i))) {
        ok[i] = true;
        break;
      }
    }
  }
  return ok[n];
}

const KEYBOARD = ["qwert", "werty", "asdf", "sdfg", "zxcv", "qaz", "wsx", "1234", "2345", "3456", "4567", "5678", "6789", "9876", "8765", "7654", "6543", "5432", "4321"];

/** A password that is long and mixed enough but still easy to guess: a common word with digits and a symbol, a keyboard run, repeated characters. */
export function isGuessablePassword(p: string): boolean {
  const lower = p.toLowerCase();
  if (COMMON.has(lower)) return true;
  // Once with only the letters ("Parola123#" → parola), once with look-alikes undone ("P@r0la" → parola).
  const core = letterCore(p, false);
  if (isMadeOfWords(core) || isMadeOfWords(letterCore(p, true))) return true;
  if (new Set(core).size <= 2) return true; // aaaaaa, ababab
  if (new Set(lower).size <= 3) return true;
  if (KEYBOARD.some((k) => lower.includes(k)) && core.length <= 8) return true;
  return false;
}

export const WEAK_PASSWORD_MESSAGE =
  "Alege o parolă mai greu de ghicit.";

/** The four requirements, in the order the password form lists them. */
export const passwordChecks = (p: string) => [
  { key: "len", label: "cel puțin 8 caractere", ok: p.length >= 8 },
  { key: "lower", label: "o literă mică", ok: /[a-z]/.test(p) },
  { key: "upper", label: "o literă mare", ok: /[A-Z]/.test(p) },
  { key: "digit", label: "o cifră sau un caracter special", ok: /[\d\W_]/.test(p) },
];
const meetsRule = (p: string) => passwordChecks(p).every((c) => c.ok);

export const isStrongPassword = (p: string) => meetsRule(p) && !isGuessablePassword(p);

/** The message that explains why this password is refused (the basic rule, or "too easy to guess"). */
export const passwordMessage = (p: string) => (meetsRule(p) && isGuessablePassword(p) ? WEAK_PASSWORD_MESSAGE : PASSWORD_RULE_MESSAGE);

export const PWNED_MESSAGE = "Această parolă apare în listele publice de parole furate. Alegeți alta.";

/**
 * Is this password in the public lists of leaked passwords (Have I Been Pwned)? Only the first five
 * characters of its SHA-1 hash are sent (k-anonymity), never the password. Any failure counts as "not found".
 */
export async function isPwnedPassword(password: string): Promise<boolean> {
  try {
    const bytes = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
    const hash = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const res = await fetch("https://api.pwnedpasswords.com/range/" + hash.slice(0, 5), { headers: { "Add-Padding": "true" } });
    if (!res.ok) return false;
    const suffix = hash.slice(5);
    return (await res.text()).split(/\r?\n/).some((line) => {
      const [s, n] = line.trim().split(":");
      return s === suffix && Number(n) > 0;
    });
  } catch {
    return false;
  }
}
