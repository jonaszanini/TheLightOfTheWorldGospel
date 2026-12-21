import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import TextField from '@/Components/Admin/TextField';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Eye, FileText } from 'lucide-react';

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

      <div className="mb-5">
        <Link
          href={route('admin.printables.index')}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dusk hover:text-amberdeep"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to printables</span>
        </Link>
        <h1 className="font-story text-3xl font-bold text-bark">
          {isEdit ? printable.title : 'New printable pack'}
        </h1>
      </div>

      {isEdit ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bark bg-limestone p-4 shadow-[0_3px_0_#2B1D14]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Status:</span>
            <AdminStatusBadge value={printable.status} />
            <AdminStatusBadge value={printable.access} />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={route('admin.preview.printables', printable.slug)}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-parchment px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              Preview
            </a>
            {printable.status === 'draft' ? (
              <Link
                href={route('admin.printables.publish', printable.slug)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-olive px-5 py-2 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A] sm:text-sm"
              >
                Publish Live
              </Link>
            ) : (
              <Link
                href={route('admin.printables.unpublish', printable.slug)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-coral px-5 py-2 text-xs font-extrabold text-parchment hover:bg-coralLight sm:text-sm"
              >
                Unpublish
              </Link>
            )}
          </div>
        </div>
      ) : null}

      <StorybookCard className="bg-white p-6 sm:p-8">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              label="Title"
              id="printable_title"
              value={data.title}
              onChange={(value) => setData('title', value)}
              error={errors.title}
            />
            <TextField
              label="Slug"
              id="printable_slug"
              value={data.slug}
              onChange={(value) => setData('slug', value)}
              error={errors.slug}
            />
            <TextField
              label="Age range"
              id="printable_age_range"
              value={data.age_range}
              onChange={(value) => setData('age_range', value)}
              error={errors.age_range}
            />
            <div>
              <label htmlFor="printable_access" className="admin-label">
                Access Level
              </label>
              <select
                id="printable_access"
                className="admin-control"
                value={data.access}
                onChange={(event) => setData('access', event.target.value)}
              >
                <option value="free">Free (Adult Gate)</option>
                <option value="member">Member Only</option>
                <option value="paid">Paid / Shop</option>
              </select>
            </div>
          </div>

          <TextField
            label="Summary"
            id="printable_summary"
            value={data.summary}
            onChange={(value) => setData('summary', value)}
            error={errors.summary}
          />

          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              label="Verse reference"
              id="printable_verse_reference"
              value={data.verse_reference}
              onChange={(value) => setData('verse_reference', value)}
              error={errors.verse_reference}
            />
            <TextField
              as="textarea"
              rows={3}
              label="Verse text (NIrV)"
              id="printable_verse_text"
              value={data.verse_text}
              onChange={(value) => setData('verse_text', value)}
              error={errors.verse_text}
              className="md:col-span-2"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t-2 border-sanddark pt-5">
            <StorybookButton type="submit" variant="amber" disabled={processing} className="rounded-xl px-7 py-3">
              Save printable
            </StorybookButton>
            <Link
              href={route('admin.printables.index')}
              className="storybook-btn rounded-xl bg-limestone px-5 py-3 text-sm font-extrabold text-bark hover:bg-sanddark"
            >
              Cancel
            </Link>
          </div>
        </form>
      </StorybookCard>

      {isEdit ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <StorybookCard className="bg-white p-6">
            <h2 className="font-story text-xl font-bold text-bark">Preview images (public)</h2>
            <p className="mt-1 text-xs font-semibold text-barksoft">
              Shown publicly on the printable gallery before downloading.
            </p>
            {previews.length > 0 ? (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((preview) => (
                  <li key={preview.id}>
                    <img
                      src={preview.url}
                      alt=""
                      className="aspect-[17/22] w-full rounded-xl border-2 border-bark bg-limestone object-contain"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl bg-limestone p-4 text-xs font-bold text-barksoft">
                No preview images uploaded yet.
              </p>
            )}
            <form onSubmit={uploadPreview} className="mt-5 flex flex-wrap items-end gap-3 border-t border-sanddark pt-4">
              <label className="flex-1 text-xs font-extrabold uppercase tracking-wider text-barksoft">
                Upload preview image
                <input
                  type="file"
                  accept="image/*"
                  className="mt-2 block w-full text-xs font-bold text-bark file:mr-3 file:rounded-xl file:border-2 file:border-bark file:bg-limestone file:px-3 file:py-1.5 file:text-xs file:font-extrabold"
                  onChange={(event) => setData('preview', event.target.files?.[0] ?? null)}
                />
              </label>
              <StorybookButton
                type="submit"
                variant="dusk"
                disabled={!data.preview}
                className="rounded-xl px-4 py-2 text-xs"
              >
                Add preview
              </StorybookButton>
            </form>
          </StorybookCard>

          <StorybookCard className="bg-white p-6">
            <h2 className="font-story text-xl font-bold text-bark">Private PDF files</h2>
            <p className="mt-1 text-xs font-semibold text-barksoft">
              Served strictly via expiring signed URLs after adult verification.
            </p>
            {files.length === 0 ? (
              <p className="mt-4 rounded-xl bg-limestone p-4 text-xs font-bold text-barksoft">
                No PDF files attached yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {files.map((file) => (
                  <li
                    key={file.id}
                    className="flex items-center justify-between gap-3 rounded-xl border-2 border-bark/20 bg-parchment px-4 py-3 text-sm font-bold text-bark"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-dusk" aria-hidden="true" />
                      <span>{file.label}</span>
                    </span>
                    <span className="text-xs font-semibold text-barksoft">
                      {file.pages ? `${file.pages} pages` : ''}
                      {file.hasAsset ? '' : ' • Missing file'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </StorybookCard>
        </div>
      ) : null}
    </AdminLayout>
  );
}
