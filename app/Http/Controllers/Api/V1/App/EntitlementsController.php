<?php

namespace App\Http\Controllers\Api\V1\App;

use App\Http\Controllers\Api\V1\App\Concerns\BuildsAppPayloads;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EntitlementsController extends Controller
{
    use BuildsAppPayloads;

    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');

        return response()->json($this->entitlementsPayload($user));
    }
}
