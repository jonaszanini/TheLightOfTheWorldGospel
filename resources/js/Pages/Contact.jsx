import InputError from '@/Components/InputError';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

const inputClass =
  'mt-1 w-full rounded-xl border-2 border-ink bg-cream px-4 py-2.5 text-ink shadow-[0_2px_0_#2B1D14] focus:border-sky focus:ring-sky';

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

      <StorybookCard className="bg-white p-8 sm:p-10">
        <SectionHeading
          title="Contact (adults only)"
          description="This form is for parents, guardians, teachers, and other adults supporting kids who watch our channel. If you are under 18, please ask a parent or teacher to contact us on your behalf. We do not collect information from children."
        />

        {flash.status === 'contact-sent' && (
          <p
            className="mt-6 rounded-xl border-2 border-ink bg-meadowLight px-4 py-3 text-ink shadow-[0_3px_0_#2B1D14]"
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
            <label htmlFor="name" className="block text-sm font-display font-semibold text-ink">
              Your name
            </label>
            <input
              id="name"
              type="text"
              value={data.name}
              onChange={(event) => setData('name', event.target.value)}
              className={inputClass}
              required
              autoComplete="name"
            />
            <InputError message={errors.name} className="mt-2" />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-display font-semibold text-ink">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={data.email}
              onChange={(event) => setData('email', event.target.value)}
              className={inputClass}
              required
              autoComplete="email"
            />
            <InputError message={errors.email} className="mt-2" />
          </div>

          <div>
            <label htmlFor="subject" className="block text-sm font-display font-semibold text-ink">
              Subject (optional)
            </label>
            <input
              id="subject"
              type="text"
              value={data.subject}
              onChange={(event) => setData('subject', event.target.value)}
              className={inputClass}
              autoComplete="off"
            />
            <InputError message={errors.subject} className="mt-2" />
          </div>

          <div>
            <label htmlFor="body" className="block text-sm font-display font-semibold text-ink">
              Message
            </label>
            <textarea
              id="body"
              rows={6}
              value={data.body}
              onChange={(event) => setData('body', event.target.value)}
              className={inputClass}
              required
            />
            <InputError message={errors.body} className="mt-2" />
          </div>

          <StorybookButton type="submit" variant="gold" disabled={processing} className="w-full sm:w-auto">
            Send message
          </StorybookButton>
        </form>
      </StorybookCard>
    </SiteLayout>
  );
}