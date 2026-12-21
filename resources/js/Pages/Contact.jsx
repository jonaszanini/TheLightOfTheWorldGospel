import FormPageSection from '@/Components/FormPageSection';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import SiteLayout from '@/Layouts/SiteLayout';
import { formStatusSuccessClass } from '@/lib/formControls';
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
      <Head title="Contact" />

      <FormPageSection className="mx-auto max-w-3xl">
        <StorybookCard variant="form" className="w-full p-7 pt-9 sm:p-10 sm:pt-12">
          <SectionHeading
            eyebrow="Parent Support Desk"
            title="Contact (adults only)"
            description="This form is for parents, guardians, teachers, and other adults supporting kids who watch our channel. If you are under 18, please ask a parent or teacher to contact us on your behalf. We do not collect information from children."
          />

          {flash.status === 'contact-sent' ? (
            <p className={`mt-6 ${formStatusSuccessClass}`} role="status" data-testid="contact-success">
              Thank you. We received your message and will reply by email when we can.
            </p>
          ) : null}

          <form onSubmit={submit} className="relative mt-8 space-y-5">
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

            <StorybookField
              id="name"
              label="Your name"
              value={data.name}
              onChange={(event) => setData('name', event.target.value)}
              error={errors.name}
              required
              autoComplete="name"
            />

            <StorybookField
              id="email"
              label="Email address"
              type="email"
              value={data.email}
              onChange={(event) => setData('email', event.target.value)}
              error={errors.email}
              required
              autoComplete="email"
            />

            <StorybookField
              id="subject"
              label="Subject (optional)"
              value={data.subject}
              onChange={(event) => setData('subject', event.target.value)}
              error={errors.subject}
              autoComplete="off"
            />

            <StorybookField
              id="body"
              label="Message"
              multiline
              rows={6}
              value={data.body}
              onChange={(event) => setData('body', event.target.value)}
              error={errors.body}
              required
            />

            <StorybookButton type="submit" variant="amber" disabled={processing} className="w-full py-3.5 sm:w-auto sm:px-8">
              Send message
            </StorybookButton>
          </form>
        </StorybookCard>
      </FormPageSection>
    </SiteLayout>
  );
}
