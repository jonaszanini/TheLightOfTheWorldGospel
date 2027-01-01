import FormPageSection from '@/Components/FormPageSection';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import SiteLayout from '@/Layouts/SiteLayout';
import { formStatusSuccessClass } from '@/lib/formControls';
import { useI18n } from '@/hooks/useI18n';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Contact() {
  const { t } = useI18n();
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
      <Head title={t('web.contact.head_title')} />

      <FormPageSection className="mx-auto max-w-3xl">
        <StorybookCard variant="form" className="w-full p-7 pt-9 sm:p-10 sm:pt-12">
          <SectionHeading
            eyebrow={t('web.contact.eyebrow')}
            title={t('web.contact.title')}
            description={t('web.contact.description')}
          />

          {flash.status === 'contact-sent' ? (
            <p className={`mt-6 ${formStatusSuccessClass}`} role="status" data-testid="contact-success">
              {t('web.contact.success')}
            </p>
          ) : null}

          <form onSubmit={submit} className="relative mt-8 space-y-5">
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="company">{t('web.contact.honeypot_label')}</label>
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
              label={t('web.contact.name_label')}
              value={data.name}
              onChange={(event) => setData('name', event.target.value)}
              error={errors.name}
              required
              autoComplete="name"
            />

            <StorybookField
              id="email"
              label={t('web.contact.email_label')}
              type="email"
              value={data.email}
              onChange={(event) => setData('email', event.target.value)}
              error={errors.email}
              required
              autoComplete="email"
            />

            <StorybookField
              id="subject"
              label={t('web.contact.subject_label')}
              value={data.subject}
              onChange={(event) => setData('subject', event.target.value)}
              error={errors.subject}
              autoComplete="off"
            />

            <StorybookField
              id="body"
              label={t('web.contact.body_label')}
              multiline
              rows={6}
              value={data.body}
              onChange={(event) => setData('body', event.target.value)}
              error={errors.body}
              required
            />

            <StorybookButton type="submit" variant="amber" disabled={processing} className="w-full py-3.5 sm:w-auto sm:px-8">
              {t('web.contact.submit')}
            </StorybookButton>
          </form>
        </StorybookCard>
      </FormPageSection>
    </SiteLayout>
  );
}
