<?php

namespace Database\Seeders;

use App\Models\AudioTrack;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Models\PrintablePreview;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class Sprint6aScreenshotSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        $this->seedPrintables();
        $this->seedAudioTracks();
        $this->seedUsers();
    }

    private function seedUsers(): void
    {
        $member = User::query()->updateOrCreate(
            ['email' => 'member-screenshot@example.com'],
            [
                'name' => 'Screenshot Member',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'adult_confirmed_at' => now(),
            ],
        );
        if (! $member->subscriptions()->where('stripe_id', 'sub_screenshot_member')->exists()) {
            $member->subscriptions()->create([
                'type' => 'default',
                'stripe_id' => 'sub_screenshot_member',
                'stripe_status' => 'active',
                'stripe_price' => 'price_month',
                'quantity' => 1,
            ]);
        }

        User::query()->updateOrCreate(
            ['email' => 'admin-screenshot@example.com'],
            [
                'name' => 'Screenshot Admin',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'adult_confirmed_at' => now(),
                'is_admin' => true,
            ],
        );
    }

    private function seedPrintables(): void
    {
        $items = [
            ['slug' => 'screenshot-free-pack', 'title' => 'Free coloring pack', 'access' => 'free'],
            ['slug' => 'screenshot-member-pack', 'title' => 'Member activity pack', 'access' => 'member'],
            ['slug' => 'screenshot-nativity-pack', 'title' => 'Nativity worksheets', 'access' => 'member'],
        ];

        foreach ($items as $index => $item) {
            $printable = Printable::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'title' => $item['title'],
                    'summary' => 'Calm Bible activities for families, ages 3 to 8.',
                    'age_range' => '3-8',
                    'verse_text' => 'God so loved the world that he gave his one and only Son.',
                    'verse_reference' => 'John 3:16',
                    'access' => $item['access'],
                    'status' => 'published',
                    'published_at' => now(),
                ],
            );

            $path = 'printables/previews/'.$item['slug'].'.webp';
            Storage::disk('public')->put($path, $this->webpPlaceholder($index + 1));
            $asset = MediaAsset::query()->updateOrCreate(
                ['path' => $path, 'disk' => 'public'],
                [
                    'kind' => 'image',
                    'visibility' => 'public',
                    'mime' => 'image/webp',
                    'size_bytes' => 100,
                ],
            );
            PrintablePreview::query()->updateOrCreate(
                ['printable_id' => $printable->id, 'media_asset_id' => $asset->id],
                ['sort' => 1],
            );

            $pdfPath = 'printables/files/'.$item['slug'].'.pdf';
            Storage::disk('local')->put($pdfPath, '%PDF-1.4 sample');
            $pdf = MediaAsset::query()->updateOrCreate(
                ['path' => $pdfPath, 'disk' => 'local'],
                [
                    'kind' => 'pdf',
                    'visibility' => 'private',
                    'mime' => 'application/pdf',
                    'size_bytes' => 20,
                ],
            );
            PrintableFile::query()->updateOrCreate(
                ['printable_id' => $printable->id, 'source_name' => $item['slug'].'.pdf'],
                [
                    'media_asset_id' => $pdf->id,
                    'sort' => 1,
                    'label' => 'Activity pack',
                    'pages' => 6,
                ],
            );
        }
    }

    private function seedAudioTracks(): void
    {
        foreach (['screenshot-bedtime-1' => 'A gentle night story', 'screenshot-bedtime-2' => 'Stars over Bethlehem'] as $slug => $title) {
            $mp3Path = 'audio/'.$slug.'.mp3';
            Storage::disk('local')->put($mp3Path, str_repeat("\0", 128));

            $asset = MediaAsset::query()->updateOrCreate(
                ['path' => $mp3Path, 'disk' => 'local'],
                [
                    'kind' => 'mp3',
                    'visibility' => 'private',
                    'mime' => 'audio/mpeg',
                    'size_bytes' => 128,
                ],
            );

            AudioTrack::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $title,
                    'asset_id' => $asset->id,
                    'duration_seconds' => 60,
                    'sort' => str_ends_with($slug, '1') ? 1 : 2,
                    'status' => 'published',
                    'published_at' => now(),
                ],
            );
        }
    }

    private function webpPlaceholder(int $number): string
    {
        $image = imagecreatetruecolor(800, 600);
        $color = imagecolorallocate($image, 46 + ($number * 20), 181, 229);
        imagefilledrectangle($image, 0, 0, 800, 600, $color);
        imagestring($image, 5, 300, 280, 'Preview '.$number, imagecolorallocate($image, 43, 29, 20));
        ob_start();
        imagewebp($image, null, 85);
        $bytes = ob_get_clean() ?: '';
        imagedestroy($image);

        return $bytes;
    }
}
