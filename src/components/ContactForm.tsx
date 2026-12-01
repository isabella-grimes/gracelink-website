import { AnimatePresence, motion } from 'framer-motion';
import { useId, useState, type FormEvent } from 'react';
import { companies } from '../data/companies';
import { site } from '../data/site';
import { useLang } from '../i18n';
import { useTheme } from '../lib/theme';
import { waLink } from '../lib/whatsapp';
import { Icon } from './Icon';
import { Turnstile } from './Turnstile';

type Status = 'idle' | 'sending' | 'success' | 'error';
interface Fields {
  name: string;
  phone: string;
  company: string;
  message: string;
}
const empty: Fields = { name: '', phone: '', company: '', message: '' };
const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;

/** Contact form → Cloudflare Pages Function (/api/contact) protected by Turnstile. */
export function ContactForm() {
  const { t, l, lang } = useLang();
  const { theme } = useTheme();
  const uid = useId();
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields | 'captcha', string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [honeypot, setHoneypot] = useState('');

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const next: typeof errors = {};
    if (!fields.name.trim()) next.name = t('contact.form.required');
    if (!fields.phone.trim()) next.phone = t('contact.form.required');
    else if (!PHONE_RE.test(fields.phone.trim())) next.phone = t('contact.form.invalidPhone');
    if (!fields.company) next.company = t('contact.form.required');
    if (!fields.message.trim()) next.message = t('contact.form.required');
    if (!token) next.captcha = t('contact.form.captcha');
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) document.getElementById(`${uid}-${first}`)?.focus();
    return !first;
  };

  const companyName = companies.find((c) => c.id === fields.company);
  const whatsappFallback = waLink(
    companyName?.whatsapp ?? site.primaryWhatsapp,
    `${fields.name}${fields.phone ? ` (${fields.phone})` : ''}${companyName ? ` — ${l(companyName.name)}` : ''}\n\n${fields.message}`,
  );

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending' || !validate()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...fields, lang, token, website: honeypot }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('success');
      setFields(empty);
    } catch {
      setStatus('error');
    } finally {
      setToken(null);
      setResetKey((k) => k + 1);
    }
  };

  const field = (k: keyof Fields) => ({
    id: `${uid}-${k}`,
    name: k,
    value: fields[k],
    onChange: set(k),
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined,
  });

  const Err = ({ k }: { k: keyof typeof errors }) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm font-medium text-red-600 dark:text-red-400">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-[28px] border border-line bg-surface p-6 shadow-card sm:p-8" aria-labelledby={`${uid}-title`}>
      <h3 id={`${uid}-title`} className="font-display text-2xl font-bold text-ink">
        {t('contact.form.title')}
      </h3>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="mb-1.5 block text-sm font-semibold text-ink">
            {t('contact.form.name')}
          </label>
          <input {...field('name')} type="text" autoComplete="name" maxLength={100} required className="field" />
          <Err k="name" />
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className="mb-1.5 block text-sm font-semibold text-ink">
            {t('contact.form.phone')}
          </label>
          <input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={20} required placeholder="05x xxx xxxx" className="field text-start [:root[lang=ar]_&]:text-right" />
          <Err k="phone" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-company`} className="mb-1.5 block text-sm font-semibold text-ink">
            {t('contact.form.company')}
          </label>
          <select {...field('company')} required className="field appearance-none bg-[length:20px] bg-[position:right_1rem_center] bg-no-repeat [:root[lang=ar]_&]:bg-[position:left_1rem_center]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237a86a8' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}>
            <option value="" disabled>
              {t('contact.form.companyPlaceholder')}
            </option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {l(c.name)}
              </option>
            ))}
          </select>
          <Err k="company" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-message`} className="mb-1.5 block text-sm font-semibold text-ink">
            {t('contact.form.message')}
          </label>
          <textarea {...field('message')} rows={4} maxLength={2000} required className="field resize-y" />
          <Err k="message" />
        </div>
        {/* Honeypot — hidden from people, tempting for bots */}
        <div aria-hidden="true" className="sr-only">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" />
          </label>
        </div>
        <div className="sm:col-span-2">
          <Turnstile onToken={(tk) => { setToken(tk); if (tk) setErrors((er) => ({ ...er, captcha: undefined })); }} lang={lang} theme={theme} resetKey={resetKey} />
          <Err k="captcha" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? t('contact.form.sending') : t('contact.form.submit')}
          <Icon name="arrow" size={18} flipRtl />
        </button>
        <p className="text-xs text-muted">{t('contact.form.privacy')}</p>
      </div>

      <div aria-live="polite" className="mt-4">
        <AnimatePresence mode="wait">
          {status === 'success' && (
            <motion.p key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-2 rounded-2xl bg-brand-green/10 p-4 text-sm font-medium text-[#0d6b25] dark:text-[#6ee38a]">
              <Icon name="check" size={18} /> {t('contact.form.success')}
            </motion.p>
          )}
          {status === 'error' && (
            <motion.div key="err" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-red-500/10 p-4 text-sm text-ink">
              <p className="font-medium">{t('contact.form.error')}</p>
              <a href={whatsappFallback} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 font-semibold text-[#0d6b25] underline underline-offset-4 dark:text-[#6ee38a]">
                <Icon name="whatsapp" size={16} /> {t('contact.form.fallback')}
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
