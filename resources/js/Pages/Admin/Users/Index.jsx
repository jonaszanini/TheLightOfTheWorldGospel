import AdminPagination from '@/Components/Admin/AdminPagination';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, useForm } from '@inertiajs/react';
import {
  KeyRound,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useState } from 'react';

function planBadgeClass(plan) {
  if (plan === 'admin') {
    return 'bg-dusk text-parchment border-bark';
  }
  if (plan === 'family') {
    return 'bg-amberglow text-bark border-bark';
  }
  return 'bg-limestone text-barksoft border-bark/40';
}

function planLabel(plan) {
  if (plan === 'admin') {
    return 'Admin';
  }
  if (plan === 'family') {
    return 'Family Plan';
  }
  return 'Free';
}

function authProviderLabel(provider) {
  if (provider === 'local_and_google') {
    return 'Email + Google';
  }
  if (provider === 'google') {
    return 'Google';
  }
  return 'Email';
}

function createdViaLabel(via) {
  switch (via) {
    case 'google_web':
      return 'via Google Web';
    case 'google_android':
      return 'via Google Android';
    case 'admin_studio':
      return 'via Admin Studio';
    case 'site_local':
      return 'via Website';
    default:
      return null;
  }
}

function formatDate(iso) {
  if (!iso) {
    return '—';
  }
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '—';
  }
}

export default function AdminUsersIndex({ users, stats, filters }) {
  const rows = Array.isArray(users?.data) ? users.data : [];

  const [search, setSearch] = useState(filters?.q || '');
  const [planFilter, setPlanFilter] = useState(filters?.plan || '');
  const [statusFilter, setStatusFilter] = useState(filters?.status || '');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);

  const addForm = useForm({
    name: '',
    email: '',
    password: '',
    plan: 'family',
    status: 'active',
  });

  const resetForm = useForm({
    password: '',
    password_confirmation: '',
  });

  const applyFilters = (event) => {
    if (event) {
      event.preventDefault();
    }
    router.get(
      route('admin.users.index'),
      {
        q: search.trim() || undefined,
        plan: planFilter || undefined,
        status: statusFilter || undefined,
      },
      { preserveState: true, preserveScroll: true, replace: true },
    );
  };

  const clearFilters = () => {
    setSearch('');
    setPlanFilter('');
    setStatusFilter('');
    router.get(route('admin.users.index'), {}, { preserveState: true, replace: true });
  };

  const openAddModal = () => {
    addForm.reset();
    addForm.clearErrors();
    setAddModalOpen(true);
  };

  const submitAddUser = (event) => {
    event.preventDefault();
    addForm.post(route('admin.users.store'), {
      preserveScroll: true,
      onSuccess: () => {
        setAddModalOpen(false);
        addForm.reset();
      },
    });
  };

  const togglePlan = (user) => {
    const nextPlan = user.plan === 'family' ? 'free' : 'family';
    router.patch(
      route('admin.users.update-plan', user.id),
      { plan: nextPlan },
      { preserveScroll: true },
    );
  };

  const toggleStatus = (user) => {
    router.patch(route('admin.users.toggle-status', user.id), {}, { preserveScroll: true });
  };

  const openResetModal = (user) => {
    resetForm.reset();
    resetForm.clearErrors();
    setResetTarget(user);
  };

  const submitResetPassword = (event) => {
    event.preventDefault();
    if (!resetTarget) {
      return;
    }
    resetForm.patch(route('admin.users.reset-password', resetTarget.id), {
      preserveScroll: true,
      onSuccess: () => {
        setResetTarget(null);
        resetForm.reset();
      },
    });
  };

  return (
    <AdminLayout title="Family Accounts">
      <Head title="Admin family accounts">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-story text-3xl font-bold text-bark">Family Accounts</h1>
          <p className="mt-0.5 text-sm font-semibold text-barksoft">
            Manage registered parent accounts, grant Family Plan access to testers or reviewers, reset passwords, and deactivate accounts.
          </p>
        </div>
        <StorybookButton
          type="button"
          variant="amber"
          onClick={openAddModal}
          className="gap-2 rounded-xl px-5 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add User
        </StorybookButton>
      </div>

      {/* Summary Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StorybookCard className="rounded-2xl bg-limestone px-5 py-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">
            Total Accounts
          </p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats?.total ?? 0}</p>
        </StorybookCard>
        <StorybookCard className="rounded-2xl bg-amberglow px-5 py-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">
            Family &amp; Admin Access
          </p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats?.familyCount ?? 0}</p>
        </StorybookCard>
        <StorybookCard className="rounded-2xl bg-olivelight px-5 py-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">
            Active Accounts
          </p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats?.activeCount ?? 0}</p>
        </StorybookCard>
      </div>

      {/* Search & Filters */}
      <StorybookCard className="mb-6 rounded-2xl bg-parchment p-4">
        <form onSubmit={applyFilters} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-barksoft"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border-2 border-bark bg-white py-2.5 pl-10 pr-3 text-sm font-semibold text-bark placeholder:text-barksoft/60 focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
            />
          </div>

          <select
            value={planFilter}
            onChange={(event) => setPlanFilter(event.target.value)}
            aria-label="Filter by plan"
            className="rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-bold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
          >
            <option value="">All Plans</option>
            <option value="free">Free</option>
            <option value="family">Family Plan</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-bold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="storybook-btn rounded-xl bg-dusk px-4 py-2.5 text-xs font-extrabold text-parchment hover:bg-duskdeep"
            >
              Filter
            </button>
            {(filters?.q || filters?.plan || filters?.status) ? (
              <button
                type="button"
                onClick={clearFilters}
                className="storybook-btn rounded-xl bg-limestone px-3.5 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark"
              >
                Reset
              </button>
            ) : null}
          </div>
        </form>
      </StorybookCard>

      {/* Users Table */}
      <StorybookCard className="overflow-hidden rounded-3xl bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-bark bg-limestone text-xs font-extrabold uppercase tracking-wider text-bark">
                <th className="px-5 py-3.5">Account</th>
                <th className="px-4 py-3.5">Role / Plan</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sanddark">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm font-semibold text-barksoft">
                    No matching family accounts found.
                  </td>
                </tr>
              ) : (
                rows.map((user) => {
                  const isActive = user.status === 'active';
                  return (
                    <tr key={user.id} className="transition hover:bg-parchment/70">
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-story text-base font-bold text-bark">{user.name}</p>
                          {user.isCurrentUser ? (
                            <span className="rounded-full border border-bark/30 bg-dusklight px-2 py-0.5 text-[10px] font-extrabold text-dusk">
                              You
                            </span>
                          ) : null}
                          {user.hasStripeSubscription ? (
                            <span className="rounded-full border border-bark/30 bg-olivelight px-2 py-0.5 text-[10px] font-extrabold text-olive">
                              Stripe
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs font-semibold text-barksoft">{user.email}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-bark/20 bg-parchment px-2 py-0.5 text-[10px] font-extrabold text-barksoft">
                            {authProviderLabel(user.authProvider)}
                          </span>
                          {createdViaLabel(user.createdVia) ? (
                            <span className="text-[10px] font-bold text-barksoft/80">
                              {createdViaLabel(user.createdVia)}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-extrabold ${planBadgeClass(user.effectivePlan)}`}
                        >
                          {user.effectivePlan === 'admin' ? (
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : user.effectivePlan === 'family' ? (
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : null}
                          {planLabel(user.effectivePlan)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border-2 px-3 py-1 text-xs font-extrabold ${
                            isActive
                              ? 'border-bark/40 bg-olivelight text-olive'
                              : 'border-bark/40 bg-sanddark text-barksoft'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-barksoft">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {!user.isAdmin ? (
                            <button
                              type="button"
                              onClick={() => togglePlan(user)}
                              className={`storybook-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold ${
                                user.plan === 'family'
                                  ? 'bg-limestone text-bark hover:bg-sanddark'
                                  : 'bg-amberlamp text-bark hover:bg-amberdeep'
                              }`}
                            >
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              {user.plan === 'family' ? 'Set Free' : 'Grant Family'}
                            </button>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => openResetModal(user)}
                            className="storybook-btn inline-flex items-center gap-1 rounded-full bg-dusklight px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-parchment"
                          >
                            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                            {user.hasPassword === false ? 'Set Password' : 'Password'}
                          </button>

                          <button
                            type="button"
                            disabled={user.isCurrentUser}
                            onClick={() => toggleStatus(user)}
                            className={`storybook-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold disabled:cursor-not-allowed disabled:opacity-50 ${
                              isActive
                                ? 'bg-parchment text-bark hover:bg-sanddark'
                                : 'bg-olive text-parchment hover:bg-[#5B6E4A]'
                            }`}
                          >
                            {isActive ? (
                              <>
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Activate
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </StorybookCard>

      <AdminPagination links={users?.links} />

      {/* Add User Modal */}
      {addModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bark/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="addUserHeading"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setAddModalOpen(false);
            }
          }}
        >
          <StorybookCard className="w-full max-w-md rounded-3xl bg-parchment p-6">
            <div className="mb-4 flex items-center justify-between border-b-2 border-sanddark pb-3">
              <h2 id="addUserHeading" className="font-story text-xl font-bold text-bark">
                Add Family Account
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="rounded-xl border-2 border-bark bg-limestone p-1.5 text-bark"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={submitAddUser} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={addForm.data.name}
                  onChange={(event) => addForm.setData('name', event.target.value)}
                  className="w-full rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-semibold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                />
                {addForm.errors.name ? (
                  <p className="mt-1 text-xs font-bold text-red-700">{addForm.errors.name}</p>
                ) : null}
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={addForm.data.email}
                  onChange={(event) => addForm.setData('email', event.target.value)}
                  className="w-full rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-semibold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                />
                {addForm.errors.email ? (
                  <p className="mt-1 text-xs font-bold text-red-700">{addForm.errors.email}</p>
                ) : null}
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                  Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={addForm.data.password}
                  onChange={(event) => addForm.setData('password', event.target.value)}
                  className="w-full rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-semibold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                />
                {addForm.errors.password ? (
                  <p className="mt-1 text-xs font-bold text-red-700">{addForm.errors.password}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                    Role / Plan
                  </label>
                  <select
                    value={addForm.data.plan}
                    onChange={(event) => addForm.setData('plan', event.target.value)}
                    className="w-full rounded-xl border-2 border-bark bg-white px-3 py-2.5 text-sm font-bold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                  >
                    <option value="free">Free</option>
                    <option value="family">Family Plan</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                    Status
                  </label>
                  <select
                    value={addForm.data.status}
                    onChange={(event) => addForm.setData('status', event.target.value)}
                    className="w-full rounded-xl border-2 border-bark bg-white px-3 py-2.5 text-sm font-bold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="storybook-btn rounded-full bg-limestone px-4 py-2 text-xs font-extrabold text-bark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addForm.processing}
                  className="storybook-btn rounded-full bg-amberlamp px-5 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep disabled:opacity-60"
                >
                  {addForm.processing ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </StorybookCard>
        </div>
      ) : null}

      {/* Reset Password Modal */}
      {resetTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bark/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resetPasswordHeading"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setResetTarget(null);
            }
          }}
        >
          <StorybookCard className="w-full max-w-md rounded-3xl bg-parchment p-6">
            <div className="mb-4 flex items-center justify-between border-b-2 border-sanddark pb-3">
              <div>
                <h2 id="resetPasswordHeading" className="font-story text-xl font-bold text-bark">
                  {resetTarget.hasPassword === false ? 'Set Password' : 'Reset Password'}
                </h2>
                <p className="text-xs font-semibold text-barksoft">{resetTarget.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                aria-label="Close modal"
                className="rounded-xl border-2 border-bark bg-limestone p-1.5 text-bark"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={submitResetPassword} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={resetForm.data.password}
                  onChange={(event) => resetForm.setData('password', event.target.value)}
                  className="w-full rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-semibold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                />
                {resetForm.errors.password ? (
                  <p className="mt-1 text-xs font-bold text-red-700">{resetForm.errors.password}</p>
                ) : null}
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-bark">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={resetForm.data.password_confirmation}
                  onChange={(event) => resetForm.setData('password_confirmation', event.target.value)}
                  className="w-full rounded-xl border-2 border-bark bg-white px-3.5 py-2.5 text-sm font-semibold text-bark focus:border-dusk focus:outline-none focus:ring-2 focus:ring-amberlamp"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="storybook-btn rounded-full bg-limestone px-4 py-2 text-xs font-extrabold text-bark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetForm.processing}
                  className="storybook-btn rounded-full bg-dusk px-5 py-2 text-xs font-extrabold text-parchment hover:bg-duskdeep disabled:opacity-60"
                >
                  {resetForm.processing ? 'Saving...' : 'Update Password'}
                </button>
              </div>
            </form>
          </StorybookCard>
        </div>
      ) : null}
    </AdminLayout>
  );
}
