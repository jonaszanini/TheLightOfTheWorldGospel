<?php

namespace App\Http\Controllers;

use App\Services\Security\AdultGate;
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

        return Inertia::render('Parents/Gate', [
            'prompt' => $challenge['prompt'],
            'inputLabel' => $challenge['input_label'],
            'hint' => $challenge['hint'],
            'redirect' => $request->query('redirect'),
            'alreadyPassed' => AdultGate::passed($request),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'answer' => ['required', 'string', 'max:64'],
        ]);

        if (! AdultGate::verifyAnswer($request, $validated['answer'])) {
            return back()->withErrors([
                'answer' => 'That answer did not match. Adults can try again.',
            ]);
        }

        AdultGate::markPassed($request);

        $intended = $request->session()->pull('url.intended');

        if (is_string($intended) && $intended !== '') {
            return redirect()->to($intended);
        }

        $redirect = $request->input('redirect');

        if (is_string($redirect) && $redirect !== '' && ! str_contains($redirect, '..')) {
            return redirect('/'.ltrim($redirect, '/'));
        }

        return redirect()->route('home');
    }
}
