import TextField from '@/Components/Admin/TextField';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';

export default function AdminPrintablesEdit({ printable, episodeOptions = [], previews = [], files = [] }) {
  const isEdit = Boolean(printable?.id);

  const { data, setData, post, processing, errors, transform } = useForm({
    title: printable?.title ?? '',
    slug: printable?.slug ?? '',
    summary: printable?.summary ?? '',
    description: printable?.description ?? '',
    age_range: printable?.age_range ?? '',
    verse_text: printable?.verse_text ?? '',
    verse_reference: printable?.verse_reference ?? '',
    verse_notice: printable?.verse_notice ?? '',
    access: printable?.access ?? 'free',
    episode_id: printable?.episode_id ?? '',
    preview: null,
  });

  if (isEdit) {
    transform((formData) => {
      const payload = { ...formData, _method: 'put' };
      delete payload.preview;

      return payload;
    });
  }

  const submit = (event) => {
    event.preventDefault();
    const url = isEdit ? route('admin.printables.update', printable.slug) : route('admin.printables.store');
    post(url);
  };

  const uploadPreview = (event) => {
    event.preventDefault();
    if (!data.preview || !isEdit) {
      return;
    }
    router.post(
      route('admin.printables.previews.store', printable.slug),
      { file: data.preview },
      {
        forceFormData: true,
        onSuccess: () => setData('preview', null),
      },
    );
  };

  return (
    <AdminLayout title={isEdit ? printable.title : 'New printable'}>
      <Head title="Printable">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">{isEdit ? printable.title : 'New printable'}</h1>
        <Link href={route('admin.printables.index')} className="text-sm font-semibold underline">
          Back to list
        </Link>
      </div>

      {isEdit ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="storybook-badge bg-linen px-3 py-1 text-sm text-ink">Status: {printable.status}</span>
          <a href={route('admin.preview.printables', printable.slug)}>
            <StorybookButton className="bg-cream px-4 py-2 text-sm text-ink">Preview</StorybookButton>
          </a>
          {printable.status === 'draft' ? (
            <Link
              href={route('admin.printables.publish', printable.slug)}
              method="post"
              as="button"
              className="storybook-btn bg-meadow px-4 py-2 text-sm font-display font-semibold text-ink"
            >
              Publish
            </Link>
          ) : (
            <Link
              href={route('admin.printables.unpublish', printable.slug)}
              method="post"
              as="button"
              className="storybook-btn bg-coral px-4 py-2 text-sm font-display font-semibold text-white"
            >
              Unpublish
            </Link>
          )}
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-8 space-y-6">
        <StorybookCard className="bg-white p-6 space-y-4">
          <TextField label="Title" value={data.title} onChange={(e) => setData('title', e.target.value)} error={errors.title} />
          <TextField label="Slug" value={data.slug} onChange={(e) => setData('slug', e.target.value)} error={errors.slug} />
          <TextField label="Summary" value={data.summary} onChange={(e) => setData('summary', e.target.value)} error={errors.summary} />
          <TextField
            label="Age range"
            value={data.age_range}
            onChange={(e) => setData('age_range', e.target.value)}
            error={errors.age_range}
          />
          <label className="block text-sm font-semibold text-ink">
            Access
            <select
              className="mt-1 w-full rounded-xl border-2 border-ink px-3 py-2"
              value={data.access}
              onChange={(e) => setData('access', e.target.value)}
            >
              <option value="free">Free</option>
              <option value="member">Member</option>
              <option value="paid">Paid</option>
            </select>
          </label>
          <TextField
            as="textarea"
            label="Verse text (NIrV)"
            value={data.verse_text}
            onChange={(e) => setData('verse_text', e.target.value)}
            error={errors.verse_text}
          />
          <TextField
            label="Verse reference"
            value={data.verse_reference}
            onChange={(e) => setData('verse_reference', e.target.value)}
            error={errors.verse_reference}
          />
        </StorybookCard>

        <StorybookButton type="submit" variant="sky" disabled={processing}>
          Save printable
        </StorybookButton>
      </form>

      {isEdit ? (
        <section className="mt-10 space-y-4">
          <h2 className="font-display text-xl font-bold text-ink">Preview images (public)</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {previews.map((preview) => (
              <li key={preview.id}>
                <img src={preview.url} alt="" className="rounded-xl border-2 border-ink" />
              </li>
            ))}
          </ul>
          <form onSubmit={uploadPreview} className="flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold text-ink">
              Upload preview
              <input
                type="file"
                accept="image/*"
                className="mt-1 block text-sm"
                onChange={(e) => setData('preview', e.target.files?.[0] ?? null)}
              />
            </label>
            <StorybookButton type="submit" variant="gold" disabled={!data.preview}>
              Add preview
            </StorybookButton>
          </form>

          <h2 className="font-display text-xl font-bold text-ink">PDF files</h2>
          <ul className="space-y-2 text-sm font-semibold text-ink/80">
            {files.map((file) => (
              <li key={file.id}>
                {file.label} {file.pages ? `(${file.pages} pages)` : ''} {file.hasAsset ? '' : '(missing file)'}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </AdminLayout>
  );
}