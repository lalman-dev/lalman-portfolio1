export const CONTACT_LIMITS = {
  name: 80,
  email: 254,
  message: 2000,
  minMessage: 10,
} as const;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(v: ContactInput): ContactErrors {
  const errors: ContactErrors = {};

  if (!v.name) errors.name = "Please tell me your name.";
  else if (v.name.length > CONTACT_LIMITS.name)
    errors.name = "That name is too long.";

  if (!v.email) errors.email = "Please add your email so I can reply.";
  else if (!EMAIL_RE.test(v.email) || v.email.length > CONTACT_LIMITS.email) {
    errors.email = "That email address does not look right.";
  }

  if (v.message.length < CONTACT_LIMITS.minMessage) {
    errors.message = `Please write at least ${CONTACT_LIMITS.minMessage} characters.`;
  } else if (v.message.length > CONTACT_LIMITS.message) {
    errors.message = `Please keep it under ${CONTACT_LIMITS.message} characters.`;
  }

  return errors;
}
