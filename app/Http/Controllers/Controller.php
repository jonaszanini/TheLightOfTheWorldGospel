<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\RendersInertiaWithSeo;

abstract class Controller
{
    use RendersInertiaWithSeo;
}
