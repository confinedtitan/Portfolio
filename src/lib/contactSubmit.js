import { profile } from '../data/portfolio';

/**
 * Contact form delivery. The Contact section only calls `submitContact(form)`
 * and reads `{ ok, mode, message }`, so swapping providers never touches UI code.
 *
 * Default: `mailto` (opens the visitor's mail client, prefilled).
 * To switch to Web3Forms: add VITE_WEB3FORMS_KEY=<access key> to `.env`
 * (and to your host's env vars). Nothing else needs to change.
 */
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;

export const contactMode = WEB3FORMS_KEY ? 'web3forms' : 'mailto';

async function viaWeb3Forms({ name, email, subject, message }) {
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      name,
      email,
      subject: subject || `Portfolio message from ${name}`,
      message,
      from_name: 'Portfolio contact form',
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Message could not be sent.');
  }
  return { ok: true, mode: 'web3forms', message: "Message sent! I'll get back to you soon." };
}

function viaMailto({ name, email, subject, message }) {
  const body = `${message}\n\n— ${name} (${email})`;
  const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = href;
  return {
    ok: true,
    mode: 'mailto',
    message: 'Your email app should open with the message ready to send.',
  };
}

export async function submitContact(form) {
  return contactMode === 'web3forms' ? viaWeb3Forms(form) : viaMailto(form);
}

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email);
    return true;
  } catch {
    return false;
  }
}
