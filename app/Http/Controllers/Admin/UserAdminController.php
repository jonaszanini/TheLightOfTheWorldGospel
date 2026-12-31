<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class UserAdminController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('q'));
        $planFilter = trim((string) $request->string('plan'));
        $statusFilter = trim((string) $request->string('status'));

        $baseQuery = User::query()->where('is_ingest_service', false);

        $filteredQuery = (clone $baseQuery)
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($sub) use ($search): void {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when(in_array($planFilter, ['free', 'family', 'admin'], true), function ($query) use ($planFilter): void {
                if ($planFilter === 'admin') {
                    $query->where(function ($sub): void {
                        $sub->where('is_admin', true)->orWhere('plan', 'admin');
                    });
                } else {
                    $query->where('is_admin', false)->where('plan', $planFilter);
                }
            })
            ->when(in_array($statusFilter, ['active', 'inactive'], true), function ($query) use ($statusFilter): void {
                $query->where('status', $statusFilter);
            });

        $currentUserId = $request->user()?->id;

        $users = $filteredQuery
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'plan' => $user->isAdmin() ? 'admin' : ($user->plan ?? 'free'),
                'effectivePlan' => $user->effectivePlan(),
                'hasStripeSubscription' => $user->subscribed('default'),
                'isAdmin' => $user->isAdmin(),
                'status' => $user->status ?? 'active',
                'authProvider' => $user->authProvider(),
                'createdVia' => $user->created_via,
                'hasPassword' => $user->hasPassword(),
                'hasGoogleLinked' => $user->hasGoogleLinked(),
                'createdAt' => $user->created_at?->toIso8601String(),
                'isCurrentUser' => $user->id === $currentUserId,
            ]);

        $total = (clone $baseQuery)->count();
        $familyCount = (clone $baseQuery)
            ->where(function ($query): void {
                $query->where('plan', 'family')->orWhere('is_admin', true);
            })
            ->count();
        $activeCount = (clone $baseQuery)->where('status', 'active')->count();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'stats' => [
                'total' => $total,
                'familyCount' => $familyCount,
                'activeCount' => $activeCount,
            ],
            'filters' => [
                'q' => $search,
                'plan' => $planFilter,
                'status' => $statusFilter,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
            'plan' => ['required', 'string', 'in:free,family,admin'],
            'status' => ['required', 'string', 'in:active,inactive'],
        ]);

        $user = new User([
            'name' => trim($validated['name']),
            'email' => mb_strtolower(trim($validated['email'])),
            'password' => $validated['password'],
            'country' => 'CA',
            'locale' => 'en',
        ]);
        $user->email_verified_at = now();
        $user->adult_confirmed_at = now();
        $user->plan = $validated['plan'];
        $user->is_admin = $validated['plan'] === 'admin';
        $user->status = $validated['status'];
        $user->auth_provider = 'local';
        $user->created_via = 'admin_studio';
        $user->save();

        return back()->with('status', 'User account created.');
    }

    public function updatePlan(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'plan' => ['required', 'string', 'in:free,family,admin'],
        ]);

        if ($user->id === $request->user()?->id && $validated['plan'] !== 'admin') {
            return back()->withErrors([
                'plan' => 'You cannot remove your own admin role.',
            ]);
        }

        $user->plan = $validated['plan'];
        $user->is_admin = $validated['plan'] === 'admin';
        $user->save();

        $label = match ($validated['plan']) {
            'admin' => 'Admin',
            'family' => 'Family Plan',
            default => 'Free',
        };

        return back()->with('status', "{$user->name} updated to {$label}.");
    }

    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()?->id) {
            return back()->withErrors([
                'status' => 'You cannot deactivate your own account.',
            ]);
        }

        $nextStatus = $user->isActive() ? 'inactive' : 'active';
        $user->status = $nextStatus;
        $user->save();

        if ($nextStatus === 'inactive') {
            $user->tokens()->delete();

            if (config('session.driver') === 'database') {
                DB::table(config('session.table', 'sessions'))
                    ->where('user_id', $user->id)
                    ->delete();
            }
        }

        $message = $nextStatus === 'active'
            ? "{$user->name} has been reactivated."
            : "{$user->name} has been deactivated.";

        return back()->with('status', $message);
    }

    public function resetPassword(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
        ]);

        $user->password = $validated['password'];
        if ($user->hasGoogleLinked()) {
            $user->auth_provider = 'local_and_google';
        }
        $user->save();
        $user->tokens()->delete();

        return back()->with('status', "Password updated for {$user->name}.");
    }
}
