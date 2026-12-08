/** A strong password: at least 8 characters with an uppercase letter, a lowercase letter and a digit. */
export const PASSWORD_RULE_MESSAGE = "Parola trebuie să aibă cel puțin 8 caractere, o literă mare, o literă mică și o cifră.";

export const isStrongPassword = (p: string) => p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p);
