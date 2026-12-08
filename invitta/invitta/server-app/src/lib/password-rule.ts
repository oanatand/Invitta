import { z } from "zod";

export const PASSWORD_RULE_MESSAGE = "Parola trebuie să aibă cel puțin 8 caractere, o literă mare, o literă mică și o cifră.";

/** At least 8 characters with an uppercase letter, a lowercase letter and a digit. */
export const strongPassword = z
  .string()
  .max(200)
  .refine((p) => p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), { message: PASSWORD_RULE_MESSAGE });
