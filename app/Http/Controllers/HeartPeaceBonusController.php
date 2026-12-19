<?php

namespace App\Http\Controllers;

use App\Models\NewsletterSubscriber;
use App\Services\BookBonus\HeartPeaceJournalBonus;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HeartPeaceBonusController extends Controller
{
    public function show(): Response
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/').'/heart-peace-k4r';

        return $this->renderInertiaWithSeo('HeartPeace/Bonus', [
            'pdfReady' => HeartPeaceJournalBonus::isAvailable(),
            'downloadUrl' => route('heart-peace-k4r.download'),
            'newsletterConsent' => (string) config('book_bonus.heart_peace_k4r.newsletter_consent_text'),
            'newsletterMarketingText' => (string) config('book_bonus.heart_peace_k4r.newsletter_marketing_text'),
        ], [
            'title' => 'Free 30-Day Prayer & Coloring Journal | Heart & Peace',
            'description' => 'A free printable 30-day prayer and coloring journal for parents and children, matching the Heart & Peace book series (books L01–L05). US Letter, black and white, home printable.',
            'canonical' => $canonical,
            'robots' => 'noindex, nofollow',
        ]);
    }

    public function download(): StreamedResponse
    {
        if (! HeartPeaceJournalBonus::isAvailable()) {
            abort(404);
        }

        $disk = HeartPeaceJournalBonus::disk();
        $path = HeartPeaceJournalBonus::storagePath();
        $filename = HeartPeaceJournalBonus::downloadFilename();

        $response = response()->streamDownload(
            function () use ($disk, $path): void {
                $stream = Storage::disk($disk)->readStream($path);
                if (is_resource($stream)) {
                    fpassthru($stream);
                    fclose($stream);
                }
            },
            $filename,
            [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="'.$filename.'"',
                'X-Robots-Tag' => 'noindex, nofollow',
            ],
        );

        $response->headers->set('Cache-Control', 'no-cache, must-revalidate', true);

        return $response;
    }

    public function storeNewsletter(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255'],
            'consent' => ['accepted'],
            'marketing_consent' => ['sometimes', 'boolean'],
        ], [
            'consent.accepted' => 'Please confirm you are an adult and agree to be contacted by email.',
        ]);

        $consentText = (string) config('book_bonus.heart_peace_k4r.newsletter_consent_text');
        $marketingText = (string) config('book_bonus.heart_peace_k4r.newsletter_marketing_text');

        $payload = [
            'adult_confirmed_at' => now(),
            'consent_text' => $consentText,
            'consented_at' => now(),
            'source' => 'heart-peace-k4r',
            'ip_hash' => $request->ip() !== null ? hash('sha256', $request->ip()) : null,
            'unsubscribed_at' => null,
        ];

        if (! empty($validated['marketing_consent'])) {
            $payload['marketing_consent_at'] = now();
            $payload['marketing_consent_text'] = $marketingText;
        }

        NewsletterSubscriber::query()->updateOrCreate(
            ['email' => $validated['email']],
            $payload,
        );

        return redirect()
            ->route('heart-peace-k4r.show')
            ->with('status', 'newsletter-saved');
    }
}
