<?php

namespace App\Http\Controllers\Api\V1\Ingest\Concerns;

use App\Models\ContentRevision;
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

    /**
     * @param  array<string, mixed>  $revisionPayload
     */
    protected function finishOrRevision(
        IngestLog $log,
        Model $model,
        array $revisionPayload,
        array $extra = [],
    ): JsonResponse {
        if ($model->exists && $model->getAttribute('status') === 'published') {
            $revision = ContentRevision::query()->create([
                'subject_type' => $model->getMorphClass(),
                'subject_id' => $model->getKey(),
                'payload' => $revisionPayload,
                'source' => 'ingest',
                'status' => 'pending',
            ]);

            $log->subject()->associate($revision);

            $response = app(IngestIdempotency::class)->complete($log, array_merge([
                'revision_id' => $revision->id,
                'type' => class_basename($model),
                'slug' => $model->getAttribute('slug'),
                'revision_status' => 'pending',
                'message' => 'Changes stored as a pending revision; live content unchanged.',
            ], $extra), Response::HTTP_ACCEPTED);

            $revision->ingest_log_id = $log->id;
            $revision->save();

            return $response;
        }

        return $this->finish($log, $model, $extra);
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
