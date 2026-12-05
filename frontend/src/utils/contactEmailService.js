import emailjs from '@emailjs/browser';

export const CONTACT_RECIPIENT_EMAIL = 'itsrohith.tech@gmail.com';
export const SUBMISSION_COOLDOWN_MS = 45_000;
const DUPLICATE_WINDOW_MS = 5 * 60_000;
const MIN_HUMAN_INTERACTION_MS = 1_000;
const COOLDOWN_STORAGE_KEY = 'portfolio_contact_cooldown_until';
const LAST_HASH_STORAGE_KEY = 'portfolio_contact_last_submission';

const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export const getEmailJsConfig = () => {
  const serviceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID || '').trim();
  const templateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
  const publicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '').trim();

  return {
    serviceId,
    templateId,
    publicKey,
    isConfigured: Boolean(serviceId && templateId && publicKey),
  };
};

export const validateContactField = (field, rawValue) => {
  const value = (rawValue || '').trim();

  switch (field) {
    case 'name': {
      if (!value) return 'Please enter your name.';
      if (value.length < 2) return 'Name must be at least 2 characters.';
      if (value.length > 100) return 'Name must be 100 characters or fewer.';
      return '';
    }
    case 'email': {
      if (!value) return 'Please enter your email address.';
      if (value.length > 160 || !EMAIL_PATTERN.test(value)) {
        return 'Please enter a valid email address.';
      }
      return '';
    }
    case 'subject': {
      if (!value) return 'Please enter a subject.';
      if (value.length < 3) return 'Subject must be at least 3 characters.';
      if (value.length > 150) return 'Subject must be 150 characters or fewer.';
      return '';
    }
    case 'message': {
      if (!value) return 'Please write your message.';
      if (value.length < 10) return 'Message must be at least 10 characters.';
      if (value.length > 3000) return 'Message must be 3000 characters or fewer.';
      return '';
    }
    default:
      return '';
  }
};

export const validateContactForm = (formData) => {
  const errors = {
    name: validateContactField('name', formData.name),
    email: validateContactField('email', formData.email),
    subject: validateContactField('subject', formData.subject),
    message: validateContactField('message', formData.message),
  };

  const isValid = !errors.name && !errors.email && !errors.subject && !errors.message;
  return { isValid, errors };
};

export const getRemainingCooldownMs = () => {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    if (!Number.isFinite(until)) return 0;
    return Math.max(0, until - Date.now());
  } catch {
    return 0;
  }
};

const recordSubmissionCooldown = (payloadHash) => {
  try {
    window.localStorage.setItem(
      COOLDOWN_STORAGE_KEY,
      String(Date.now() + SUBMISSION_COOLDOWN_MS)
    );
    window.localStorage.setItem(
      LAST_HASH_STORAGE_KEY,
      JSON.stringify({
        hash: payloadHash,
        expiresAt: Date.now() + DUPLICATE_WINDOW_MS,
      })
    );
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
};

const isDuplicatePayload = (payloadHash) => {
  try {
    const raw = window.localStorage.getItem(LAST_HASH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.expiresAt !== 'number' || Date.now() > parsed.expiresAt) {
      window.localStorage.removeItem(LAST_HASH_STORAGE_KEY);
      return false;
    }
    return parsed.hash === payloadHash;
  } catch {
    return false;
  }
};

const createPayloadHash = ({ name, email, subject, message }) =>
  [
    name.trim().toLowerCase(),
    email.trim().toLowerCase(),
    subject.trim().toLowerCase(),
    message.trim().toLowerCase(),
  ].join('|');

const BLOCKED_SPAM_DOMAINS = ['mailinator.com', 'guerrillamail.com', 'yopmail.com'];

/**
 * Validates, applies client-side spam & duplicate guards, and delivers contact submissions
 * directly to itsrohith.tech@gmail.com via @emailjs/browser.
 */
export const sendContactEmail = async ({
  formData,
  honeypotValue = '',
  formOpenedAt = 0,
}) => {
  if (honeypotValue.trim()) {
    throw new Error('Submission blocked by spam protection.');
  }

  if (formOpenedAt > 0 && Date.now() - formOpenedAt < MIN_HUMAN_INTERACTION_MS) {
    throw new Error('Please take a moment to review your message before sending.');
  }

  const remainingMs = getRemainingCooldownMs();
  if (remainingMs > 0) {
    const secs = Math.ceil(remainingMs / 1000);
    throw new Error(`Please wait ${secs}s before sending another message.`);
  }

  const { isValid, errors } = validateContactForm(formData);
  if (!isValid) {
    const firstError = errors.name || errors.email || errors.subject || errors.message;
    const validationErr = new Error(firstError || 'Please complete all required fields.');
    validationErr.fieldErrors = errors;
    throw validationErr;
  }

  const trimmedEmail = formData.email.trim();
  const emailDomain = trimmedEmail.split('@')[1]?.toLowerCase() || '';
  if (BLOCKED_SPAM_DOMAINS.includes(emailDomain)) {
    const domainErr = new Error('Please use a valid non-disposable email address.');
    domainErr.fieldErrors = { email: domainErr.message };
    throw domainErr;
  }

  const payloadHash = createPayloadHash(formData);
  if (isDuplicatePayload(payloadHash)) {
    throw new Error('This exact message was already sent. Please edit your message to send again.');
  }

  const { serviceId, templateId, publicKey, isConfigured } = getEmailJsConfig();
  if (!isConfigured) {
    throw new Error(
      'Contact form is not configured yet. Please email itsrohith.tech@gmail.com directly.'
    );
  }

  const trimmedName = formData.name.trim();
  const trimmedSubject = formData.subject.trim();
  const trimmedMessage = formData.message.trim();

  const templateParams = {
    from_name: trimmedName,
    name: trimmedName,
    from_email: trimmedEmail,
    email: trimmedEmail,
    reply_to: trimmedEmail,
    to_email: CONTACT_RECIPIENT_EMAIL,
    subject: trimmedSubject,
    title: trimmedSubject,
    message: trimmedMessage,
    submitted_at: new Date().toLocaleString(),
  };

  try {
    const response = await emailjs.send(serviceId, templateId, templateParams, {
      publicKey,
      blockHeadless: true,
      blockList: {
        list: BLOCKED_SPAM_DOMAINS,
        watchVariable: 'from_email',
      },
      limitRate: {
        id: 'portfolio-contact-burst',
        throttle: 3000,
      },
    });

    if (!response || response.status < 200 || response.status >= 300) {
      throw new Error('Unable to deliver your message right now. Please try again shortly.');
    }

    recordSubmissionCooldown(payloadHash);
    return response;
  } catch (err) {
    if (err?.status === 429) {
      throw new Error('Too many requests. Please wait a moment before trying again.');
    }
    if (err?.status === 451) {
      throw new Error('Automated browser requests are blocked by EmailJS spam protection.');
    }
    if (err?.status === 403) {
      throw new Error('Submission blocked by EmailJS spam protection.');
    }
    if (err?.text) {
      throw new Error(`Delivery failed: ${err.text}`);
    }
    throw new Error(
      err?.message || 'Unable to send message right now. Please try emailing directly.'
    );
  }
};
