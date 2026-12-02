<?php

namespace App\Http\Controllers;

class LegalController extends Controller
{
    public function privacy()
    {
        return $this->renderInertiaWithSeo('Privacy', [], [
            'title' => 'Privacy Policy | The Light of the World, The Gospel Animated',
            'description' => 'How we handle information on our official site. We do not collect personal data from children. COPPA and PIPEDA aware practices for families in the US and Canada.',
        ]);
    }

    public function terms()
    {
        return $this->renderInertiaWithSeo('Terms', [], [
            'title' => 'Terms of Use | The Light of the World, The Gospel Animated',
            'description' => 'Terms of use for the official website of The Light of the World, The Gospel Animated.',
        ]);
    }
}
