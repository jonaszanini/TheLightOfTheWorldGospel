<?php

namespace App\Http\Controllers;

use App\Services\Security\AdultGate;
use App\Services\Security\SafeRedirect;
use App\Support\I18n;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParentGateController extends Controller
{
    public function show(Request $request): Response
    {
        $challenge = AdultGate::freshChallenge();
        AdultGate::storeChallenge($request, $challenge);

        $redirect = $request->query('redirect');
        if (! SafeRedirect::isSafeInternalPath(is_string($redirect) ? $redirect : null)) {
            $redirect = null;
        }

        return Inertia::render('Parents/Gate', [
            'prompt' => $challenge['prompt'],
            'inputLabel' => $challenge['input_label'],
            'hint' => $challenge['hint'],
            'redirect' => $redirect,
            'alreadyPassed' => AdultGate::passed($request),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'answer' => ['required', 'string', 'max:64'],
            'redirect' => ['nullable', 'string', 'max:255'],
        ]);

        if (! AdultGate::verifyAnswer($request, $validated['answer'])) {
            AdultGate::storeChallenge($request, AdultGate::freshChallenge());

            return back()->withErrors([
                'answer' => I18n::t('auth.parents_gate.error_mismatch'),
            ]);
        }

        AdultGate::markPassed($request);

        $intended = SafeRedirect::pullIntendedUrl($request);

        if ($intended !== null) {
            return redirect()->to($intended);
        }

        return redirect(SafeRedirect::redirectToPath($validated['redirect'] ?? null));
    }
}
