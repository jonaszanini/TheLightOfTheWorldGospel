<?php

namespace App\Http\Controllers;

use Inertia\Response;

class PlayController extends Controller
{
    public function index(): Response
    {
        return $this->renderInertiaWithSeo('Play/Index', [], [
            'title' => 'Play & Learn Hub | '.config('app.name'),
            'description' => 'Calm, ad-free Bible games, family quizzes, coloring activities, and interactive storybook adventures for children ages 3 to 8.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play',
        ]);
    }

    public function goodShepherd(): Response
    {
        return $this->renderInertiaWithSeo('Play/GoodShepherd', [], [
            'title' => "The Good Shepherd's Path | ".config('app.name'),
            'description' => 'A peaceful, low-stimulation 2D Bible storybook game inspired by Luke 15:4–6 (NIrV). Guide every lost sheep safely home to the sheepfold.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play/good-shepherd',
        ]);
    }

    public function boatOfPeace(): Response
    {
        return $this->renderInertiaWithSeo('Play/BoatOfPeace', [], [
            'title' => 'The Boat of Peace | '.config('app.name'),
            'description' => 'A calm, low-stimulation 2D Bible sailing game inspired by Mark 4:39 (NIrV). Sail across the Sea of Galilee, gather golden stars, and speak peace to the waves.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play/boat-of-peace',
        ]);
    }
}
