<?php

namespace App\Http\Controllers;

use App\Support\I18n;

class LegalController extends Controller
{
    public function privacy()
    {
        return $this->renderInertiaWithSeo('Privacy', [], [
            'title' => I18n::t('legal.meta.privacy_seo_title'),
            'description' => I18n::t('legal.meta.privacy_seo_description'),
        ]);
    }

    public function terms()
    {
        return $this->renderInertiaWithSeo('Terms', [], [
            'title' => I18n::t('legal.meta.terms_seo_title'),
            'description' => I18n::t('legal.meta.terms_seo_description'),
        ]);
    }
}
