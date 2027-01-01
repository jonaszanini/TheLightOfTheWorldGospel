<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Models\ContactMessage;
use App\Support\I18n;
use Illuminate\Http\RedirectResponse;

class ContactController extends Controller
{
    public function create()
    {
        return $this->renderInertiaWithSeo('Contact', [], [
            'title' => I18n::t('web.seo.contact_title'),
            'description' => I18n::t('web.seo.contact_description'),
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
