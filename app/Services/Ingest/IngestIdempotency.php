<?php

namespace App\Services\Ingest;

use App\Models\IngestLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

class IngestIdempotency
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function begin(
        Request $request,
        PersonalAccessToken $token,
        string $ability,
        string $endpoint,
        array $payload,
    ): IngestLog|JsonResponse {
        $key = $request->header('Idempotency-Key');
        if (! is_string($key) || trim($key) === '') {
            return response()->json(['message' => 'Idempotency-Key header is required.'], Response::HTTP_BAD_REQUEST);
        }

        $key = trim($key);
        $hash = IngestHasher::hash($payload);

        $existing = IngestLog::query()
            ->where('token_id', $token->id)
            ->where('idempotency_key', $key)
            ->first();

        if ($existing !== null) {
            if ($existing->payload_hash !== $hash) {
                return response()->json(
                    ['message' => 'Idempotency-Key was already used with a different payload.'],
                    Response::HTTP_CONFLICT
                );
            }

            $body = $existing->response ?? [];
            $status = (int) ($body['http_status'] ?? Response::HTTP_OK);

            return response()->json($body, $status)
                ->withHeaders(['X-Ingest-Idempotent-Replay' => 'true']);
        }

        return IngestLog::query()->make([
            'token_id' => $token->id,
            'ability' => $ability,
            'endpoint' => $endpoint,
            'idempotency_key' => $key,
            'payload_hash' => $hash,
            'payload_summary' => IngestHasher::sanitizeForLog($payload),
            'ip' => $request->ip(),
        ]);
    }

    public function complete(IngestLog $log, array $responseBody, int $httpStatus = Response::HTTP_OK): JsonResponse
    {
        $responseBody['http_status'] = $httpStatus;

        $log->status = 'accepted';
        $log->response = $responseBody;
        $log->save();

        return response()->json($responseBody, $httpStatus);
    }

    public function reject(IngestLog $log, array $responseBody, int $httpStatus): JsonResponse
    {
        $responseBody['http_status'] = $httpStatus;

        $log->status = 'rejected';
        $log->response = $responseBody;
        $log->save();

        return response()->json($responseBody, $httpStatus);
    }
}
