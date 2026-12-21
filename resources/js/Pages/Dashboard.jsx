import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard() {
  return (
    <AuthenticatedLayout
      header={
        <h2 className="font-story text-2xl font-bold text-bark">Dashboard</h2>
      }
    >
      <Head title="Dashboard" />

      <div className="py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <StorybookCard className="bg-white p-8">
            <h3 className="font-story text-xl font-bold text-bark">Welcome back!</h3>
            <p className="mt-2 text-sm font-semibold text-barksoft">
              You are signed in to your adult account.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <StorybookButton href={route('account.show')} variant="amber">
                Open Family Account
              </StorybookButton>
              <StorybookButton href={route('episodes.index')} variant="limestone">
                Browse Calm Episodes
              </StorybookButton>
            </div>
          </StorybookCard>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
