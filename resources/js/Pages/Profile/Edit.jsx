import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
  return (
    <AuthStorybookLayout>
      <Head title="Profile">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mx-auto w-full max-w-lg space-y-6">
        <div className="text-center">
          <Link href={route('account.show')} className="text-sm font-bold text-sky underline">
            ← Back to account
          </Link>
        </div>

        <StorybookCard variant="form" className="p-6 pt-8 sm:p-8 sm:pt-10">
          <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} className="max-w-xl" />
        </StorybookCard>

        <StorybookCard variant="form" className="p-6 pt-8 sm:p-8 sm:pt-10">
          <UpdatePasswordForm className="max-w-xl" />
        </StorybookCard>

        <StorybookCard variant="form" className="p-6 pt-8 sm:p-8 sm:pt-10">
          <DeleteUserForm className="max-w-xl" />
        </StorybookCard>
      </div>
    </AuthStorybookLayout>
  );
}