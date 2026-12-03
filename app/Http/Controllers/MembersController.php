<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class MembersController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Members/Index', [
            'message' => 'The members area is coming soon. Thank you for supporting calm Bible stories for families.',
        ]);
    }
}
