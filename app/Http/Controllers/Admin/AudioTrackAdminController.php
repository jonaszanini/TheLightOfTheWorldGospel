<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AudioTrack;
use App\Models\Episode;
use App\Models\MediaAsset;
use App\Services\Audio\AudioTrackBackgroundStorage;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AudioTrackAdminController extends Controller
{
    public function __construct(private readonly AudioTrackBackgroundStorage $backgrounds) {}

    public function index(): Response
    {
        $tracks = AudioTrack::query()
            ->orderBy('sort')
            ->orderByDesc('updated_at')
            ->paginate(25)
            ->through(fn (AudioTrack $track) => [
                'id' => $track->id,
                'title' => $track->title,
                'slug' => $track->slug,
                'status' => $track->status,
                'category' => $track->category ?? 'bedtime',
                'sort' => $track->sort,
                'updatedAt' => $track->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/AudioTracks/Index', [
            'tracks' => $tracks,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/AudioTracks/Edit', [
            'track' => null,
            'episodeOptions' => $this->episodeOptions(),
        ]);
    }

    public function store(Request $request, IngestFileStorage $files): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'unique:audio_tracks,slug'],
            'duration_seconds' => ['nullable', 'integer', 'min:0'],
            'sort' => ['nullable', 'integer', 'min:0'],
            'category' => ['required', Rule::in(['bedtime', 'morning'])],
            'episode_id' => ['nullable', 'integer', 'exists:episodes,id'],
            'file' => ['nullable', 'file', 'mimes:mp3,mpeg', 'max:51200'],
            'background_desktop' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:10240'],
            'background_mobile' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:10240'],
        ]);

        $track = new AudioTrack([
            'title' => $data['title'],
            'slug' => $data['slug'],
            'duration_seconds' => $data['duration_seconds'] ?? null,
            'sort' => $data['sort'] ?? 0,
            'category' => $data['category'],
            'episode_id' => $data['episode_id'] ?? null,
        ]);
        $track->status = 'draft';
        $track->published_at = null;

        $upload = $request->file('file');
        if ($upload) {
            $track->asset_id = $files->storeUploadedFile($upload, 'mp3')->id;
        }

        $this->applyBackgroundUploads($request, $track);

        $track->save();

        return redirect()->route('admin.audio-tracks.edit', $track)->with('status', 'Audio track created as draft.');
    }

    public function edit(AudioTrack $audioTrack): Response
    {
        $audioTrack->load(['backgroundDesktopAsset', 'backgroundMobileAsset']);

        return Inertia::render('Admin/AudioTracks/Edit', [
            'track' => [
                'id' => $audioTrack->id,
                'title' => $audioTrack->title,
                'slug' => $audioTrack->slug,
                'duration_seconds' => $audioTrack->duration_seconds,
                'sort' => $audioTrack->sort,
                'category' => $audioTrack->category ?? 'bedtime',
                'episode_id' => $audioTrack->episode_id,
                'status' => $audioTrack->status,
                'hasAsset' => $audioTrack->asset_id !== null,
                'backgroundDesktopUrl' => AudioTrackBackgroundStorage::publicUrlForAsset($audioTrack->backgroundDesktopAsset),
                'backgroundMobileUrl' => AudioTrackBackgroundStorage::publicUrlForAsset($audioTrack->backgroundMobileAsset),
            ],
            'episodeOptions' => $this->episodeOptions(),
        ]);
    }

    public function update(Request $request, AudioTrack $audioTrack, IngestFileStorage $files): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('audio_tracks', 'slug')->ignore($audioTrack->id)],
            'duration_seconds' => ['nullable', 'integer', 'min:0'],
            'sort' => ['nullable', 'integer', 'min:0'],
            'category' => ['required', Rule::in(['bedtime', 'morning'])],
            'episode_id' => ['nullable', 'integer', 'exists:episodes,id'],
            'file' => ['nullable', 'file', 'mimes:mp3,mpeg', 'max:51200'],
            'background_desktop' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:10240'],
            'background_mobile' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:10240'],
        ]);

        $audioTrack->fill([
            'title' => $data['title'],
            'slug' => $data['slug'],
            'duration_seconds' => $data['duration_seconds'] ?? null,
            'sort' => $data['sort'] ?? 0,
            'category' => $data['category'],
            'episode_id' => $data['episode_id'] ?? null,
        ]);

        $upload = $request->file('file');
        if ($upload) {
            if ($audioTrack->asset_id !== null) {
                MediaAsset::query()->whereKey($audioTrack->asset_id)->delete();
            }
            $audioTrack->asset_id = $files->storeUploadedFile($upload, 'mp3')->id;
        }

        $this->applyBackgroundUploads($request, $audioTrack);

        $audioTrack->save();

        return back()->with('status', 'Audio track saved.');
    }

    private function applyBackgroundUploads(Request $request, AudioTrack $track): void
    {
        $desktop = $request->file('background_desktop');
        if ($desktop) {
            if ($track->background_desktop_asset_id !== null) {
                MediaAsset::query()->whereKey($track->background_desktop_asset_id)->delete();
            }
            $track->background_desktop_asset_id = $this->backgrounds->storeDesktop($desktop)->id;
        }

        $mobile = $request->file('background_mobile');
        if ($mobile) {
            if ($track->background_mobile_asset_id !== null) {
                MediaAsset::query()->whereKey($track->background_mobile_asset_id)->delete();
            }
            $track->background_mobile_asset_id = $this->backgrounds->storeMobile($mobile)->id;
        }
    }

    /**
     * @return list<array{value: int, label: string}>
     */
    private function episodeOptions(): array
    {
        return Episode::query()
            ->orderByDesc('published_at')
            ->limit(200)
            ->get(['id', 'title', 'slug'])
            ->map(fn (Episode $episode) => [
                'value' => $episode->id,
                'label' => $episode->title.' ('.$episode->slug.')',
            ])
            ->all();
    }
}
