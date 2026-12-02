import InputError from '@/Components/InputError';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Contact() {
  const { flash } = usePage().props;
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    subject: '',
    body: '',
    company: '',
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('contact.store'), {
      preserveScroll: true,
      onSuccess: () => reset('name', 'email', 'subject', 'body', 'company'),
    });
  };

  return (
    <SiteLayout>
      <Head title="" />

      <div className="rounded-2xl bg-white p-8 shadow-soft sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-navy">Contact (adults only)</h1>
        <p className="mt-3 max-w-2xl text-navy/85">
          This form is for parents, guardians, teachers, and other adults supporting kids who watch our channel. If
          you are under 18, please ask a parent or teacher to contact us on your behalf. We do not collect information
          from children.
        </p>

        {flash.status === 'contact-sent' && (
          <p
            className="mt-6 rounded-2xl border border-olive bg-olive/60 px-4 py-3 text-navy"
            role="status"
            data-testid="contact-success"
          >
            Thank you. We received your message and will reply by email when we can.
          </p>
        )}

        <form onSubmit={submit} className="relative mt-8 space-y-6">
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="company">Company</label>
            <input
              id="company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={data.company}
              onChange={(event) => setData('company', event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-navy">
              Your name
            </label>
            <input
              id="name"
              type="text"
              value={data.name}
              onChange={(event) => setData('name', event.target.value)}
              className="mt-1 w-full rounded-2xl border-navy/15 shadow-soft focus:border-gold focus:ring-gold"
              required
              autoComplete="name"
            />
            <InputError message={errors.name} className="mt-2" />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-navy">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={data.email}
              onChange={(event) => setData('email', event.target.value)}
              className="mt-1 w-full rounded-2xl border-navy/15 shadow-soft focus:border-gold focus:ring-gold"
              required
              autoComplete="email"
            />
            <InputError message={errors.email} className="mt-2" />
          </div>

          <div>
            <label htmlFor="subject" className="block text-sm font-semibold text-navy">
              Subject (optional)
            </label>
            <input
              id="subject"
              type="text"
              value={data.subject}
              onChange={(event) => setData('subject', event.target.value)}
              className="mt-1 w-full rounded-2xl border-navy/15 shadow-soft focus:border-gold focus:ring-gold"
              autoComplete="off"
            />
            <InputError message={errors.subject} className="mt-2" />
          </div>

          <div>
            <label htmlFor="body" className="block text-sm font-semibold text-navy">
              Message
            </label>
            <textarea
              id="body"
              rows={6}
              value={data.body}
              onChange={(event) => setData('body', event.target.value)}
              className="mt-1 w-full rounded-2xl border-navy/15 shadow-soft focus:border-gold focus:ring-gold"
              required
            />
            <InputError message={errors.body} className="mt-2" />
          </div>

          <button
            type="submit"
            disabled={processing}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-gold px-6 py-3 font-semibold text-cream shadow-soft transition hover:bg-gold/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy disabled:opacity-60 sm:w-auto"
          >
            Send message
          </button>
        </form>
      </div>
    </SiteLayout>
  );
}