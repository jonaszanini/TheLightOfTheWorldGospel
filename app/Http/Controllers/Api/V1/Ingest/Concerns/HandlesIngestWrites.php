<?php

namespace App\Http\Controllers\Api\V1\Ingest\Concerns;

use App\Models\IngestLog;
use App\Services\Ingest\IngestIdempotency;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

trait HandlesIngestWrites
{
    protected function ingestToken(Request $request): PersonalAccessToken
    {
        /** @var PersonalAccessToken $token */
        $token = $request->user()->currentAccessToken();

        return $token;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function startIdempotent(
        Request $request,
        string $ability,
        string $endpoint,
        array $payload,
    ): IngestLog|JsonResponse {
        return app(IngestIdempotency::class)->begin(
            $request,
            $this->ingestToken($request),
            $ability,
            $endpoint,
            $payload,
        );
    }

    protected function finish(IngestLog $log, Model $model, array $extra = []): JsonResponse
    {
        $log->subject()->associate($model);

        return app(IngestIdempotency::class)->complete($log, array_merge([
            'id' => $model->getKey(),
            'type' => class_basename($model),
            'slug' => $model->getAttribute('slug') ?? null,
            'status' => $model->getAttribute('status'),
            'published_at' => $model->getAttribute('published_at'),
        ], $extra));
    }

    protected function rejectPublishedUpdate(Model $model): ?JsonResponse
    {
        if ($model->exists && $model->getAttribute('status') === 'published') {
            return response()->json([
                'message' => 'Published content cannot be modified through ingest. Update as a new slug or unpublish in admin first.',
            ], Response::HTTP_CONFLICT);
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function forceDraftOnly(array $data): array
    {
        $data['status'] = 'draft';
        $data['published_at'] = null;

        return $data;
    }
}
