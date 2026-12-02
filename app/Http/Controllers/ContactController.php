<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;

class ContactController extends Controller
{
    public function create()
    {
        return $this->renderInertiaWithSeo('Contact', [], [
            'title' => 'Contact (Adults Only) | The Light of the World, The Gospel Animated',
            'description' => 'Contact our team for questions from parents, teachers, and other adults. This form is not for children.',
        ]);
    }

    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        ContactMessage::query()->create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'subject' => $request->validated('subject'),
            'body' => $request->validated('body'),
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return redirect()->route('contact.create')->with('status', 'contact-sent');
    }
}
