<?php

namespace Database\Seeders;

use App\Models\AudioTrack;
use App\Models\Episode;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Models\PrintablePreview;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class Sprint6aScreenshotSeeder extends Seeder
{
    private const LETTER_WIDTH = 680;

    private const LETTER_HEIGHT = 880;

    private const SHORT_WIDTH = 360;

    private const SHORT_HEIGHT = 640;

    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        $this->ensurePublicStorageLinked();
        $this->seedPrintables();
        $this->seedAudioTracks();
        $this->seedShorts();
        $this->seedUsers();
    }

    private function ensurePublicStorageLinked(): void
    {
        $link = public_path('storage');
        if (! is_link($link) && ! is_dir($link)) {
            Artisan::call('storage:link');
        }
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

        User::query()->updateOrCreate(
            ['email' => 'guest-adult@example.com'],
            [
                'name' => 'Guest Adult',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'adult_confirmed_at' => now(),
            ],
        );
    }

    private function seedPrintables(): void
    {
        $items = [
            ['slug' => 'screenshot-free-pack', 'title' => 'Free coloring pack', 'access' => 'free', 'pages' => 3],
            ['slug' => 'screenshot-member-pack', 'title' => 'Member activity pack', 'access' => 'member', 'pages' => 2],
            ['slug' => 'screenshot-nativity-pack', 'title' => 'Nativity worksheets', 'access' => 'member', 'pages' => 4],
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
                    'published_at' => now()->subMinutes($index),
                ],
            );

            for ($page = 1; $page <= $item['pages']; $page++) {
                $path = 'printables/previews/'.$item['slug'].'-page-'.$page.'.webp';
                $bytes = $this->letterPageWebp($item['title'], $page, $index + $page);
                Storage::disk('public')->put($path, $bytes);
                $asset = MediaAsset::query()->updateOrCreate(
                    ['path' => $path, 'disk' => 'public'],
                    [
                        'kind' => 'image',
                        'visibility' => 'public',
                        'mime' => 'image/webp',
                        'size_bytes' => strlen($bytes),
                        'checksum' => hash('sha256', $bytes),
                    ],
                );
                PrintablePreview::query()->updateOrCreate(
                    ['printable_id' => $printable->id, 'media_asset_id' => $asset->id],
                    ['sort' => $page],
                );
            }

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
        $mp3Body = str_repeat("\0", 512);

        $tracks = [
            ['slug' => 'screenshot-bedtime-1', 'title' => 'A gentle night story', 'category' => 'bedtime', 'sort' => 1],
            ['slug' => 'screenshot-bedtime-2', 'title' => 'Stars over Bethlehem', 'category' => 'bedtime', 'sort' => 2],
            ['slug' => 'screenshot-morning-1', 'title' => 'Morning thank-you prayer', 'category' => 'morning', 'sort' => 1],
        ];

        foreach ($tracks as $track) {
            $slug = $track['slug'];
            $mp3Path = 'audio/'.$slug.'.mp3';
            Storage::disk('local')->put($mp3Path, $mp3Body);

            $asset = MediaAsset::query()->updateOrCreate(
                ['path' => $mp3Path, 'disk' => 'local'],
                [
                    'kind' => 'mp3',
                    'visibility' => 'private',
                    'mime' => 'audio/mpeg',
                    'size_bytes' => strlen($mp3Body),
                ],
            );

            $desktopPath = 'audio/backgrounds/'.$slug.'-desktop.webp';
            $mobilePath = 'audio/backgrounds/'.$slug.'-mobile.webp';
            $desktopBytes = $this->audioBackgroundWebp($track['category'], 1920, 1080);
            $mobileBytes = $this->audioBackgroundWebp($track['category'], 1080, 1920);
            Storage::disk('public')->put($desktopPath, $desktopBytes);
            Storage::disk('public')->put($mobilePath, $mobileBytes);

            $desktopAsset = MediaAsset::query()->updateOrCreate(
                ['path' => $desktopPath, 'disk' => 'public'],
                [
                    'kind' => 'image',
                    'visibility' => 'public',
                    'mime' => 'image/webp',
                    'size_bytes' => strlen($desktopBytes),
                    'checksum' => hash('sha256', $desktopBytes),
                ],
            );
            $mobileAsset = MediaAsset::query()->updateOrCreate(
                ['path' => $mobilePath, 'disk' => 'public'],
                [
                    'kind' => 'image',
                    'visibility' => 'public',
                    'mime' => 'image/webp',
                    'size_bytes' => strlen($mobileBytes),
                    'checksum' => hash('sha256', $mobileBytes),
                ],
            );

            AudioTrack::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $track['title'],
                    'category' => $track['category'],
                    'asset_id' => $asset->id,
                    'background_desktop_asset_id' => $desktopAsset->id,
                    'background_mobile_asset_id' => $mobileAsset->id,
                    'duration_seconds' => 60,
                    'sort' => $track['sort'],
                    'status' => 'published',
                    'published_at' => now(),
                ],
            );
        }
    }

    private function audioBackgroundWebp(string $category, int $width, int $height): string
    {
        $image = imagecreatetruecolor($width, $height);

        if ($category === 'morning') {
            $this->paintVerticalGradient($image, $width, $height, [255, 224, 178], [255, 200, 140], [255, 160, 72]);
            imagefilledellipse(
                $image,
                (int) ($width * 0.55),
                (int) ($height * 0.32),
                (int) (min($width, $height) * 0.7),
                (int) (min($width, $height) * 0.45),
                imagecolorallocate($image, 255, 245, 210),
            );
        } else {
            $this->paintVerticalGradient($image, $width, $height, [35, 58, 110], [48, 62, 130], [18, 28, 62]);
            imagefilledellipse(
                $image,
                (int) ($width * 0.5),
                (int) ($height * 0.68),
                (int) (min($width, $height) * 0.55),
                (int) (min($width, $height) * 0.38),
                imagecolorallocate($image, 255, 175, 70),
            );
            imagefilledellipse(
                $image,
                (int) ($width * 0.5),
                (int) ($height * 0.68),
                (int) (min($width, $height) * 0.32),
                (int) (min($width, $height) * 0.22),
                imagecolorallocate($image, 255, 210, 130),
            );
            $this->paintStars($image, $width, $height, 56);
        }

        return $this->encodeWebp($image);
    }

    /**
     * @param  array{0: int, 1: int, 2: int}  $top
     * @param  array{0: int, 1: int, 2: int}  $mid
     * @param  array{0: int, 1: int, 2: int}  $bottom
     */
    private function paintVerticalGradient(\GdImage $image, int $width, int $height, array $top, array $mid, array $bottom): void
    {
        for ($y = 0; $y < $height; $y++) {
            $t = $y / max($height - 1, 1);
            if ($t < 0.5) {
                $blend = $t * 2;
                $r = (int) ((1 - $blend) * $top[0] + $blend * $mid[0]);
                $g = (int) ((1 - $blend) * $top[1] + $blend * $mid[1]);
                $b = (int) ((1 - $blend) * $top[2] + $blend * $mid[2]);
            } else {
                $blend = ($t - 0.5) * 2;
                $r = (int) ((1 - $blend) * $mid[0] + $blend * $bottom[0]);
                $g = (int) ((1 - $blend) * $mid[1] + $blend * $bottom[1]);
                $b = (int) ((1 - $blend) * $mid[2] + $blend * $bottom[2]);
            }
            $color = imagecolorallocate($image, $r, $g, $b);
            imageline($image, 0, $y, $width, $y, $color);
        }
    }

    private function paintStars(\GdImage $image, int $width, int $height, int $count): void
    {
        $white = imagecolorallocate($image, 255, 255, 255);
        for ($i = 0; $i < $count; $i++) {
            $x = ($i * 137) % max($width - 20, 1) + 10;
            $y = ($i * 89) % (int) ($height * 0.55) + 10;
            $size = ($i % 3) + 1;
            imagefilledellipse($image, $x, $y, $size * 2, $size * 2, $white);
        }
    }

    private function seedShorts(): void
    {
        $titles = [
            'Baby Jesus in the manger',
            'Shepherds hear good news',
            'Wise men follow a star',
            'Noah builds the ark',
            'David and Goliath',
            'Daniel in the lions den',
            'Moses parts the sea',
            'Jonah and the big fish',
            'The good Samaritan',
            'Jesus calms the storm',
        ];

        foreach ($titles as $index => $title) {
            $slug = 'screenshot-short-'.($index + 1);
            $thumbPath = 'thumbnails/shorts/'.$slug.'.webp';
            $bytes = $this->shortThumbnailWebp($title, $index + 1);
            Storage::disk('public')->put($thumbPath, $bytes);

            Episode::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $title,
                    'summary' => 'A calm NIrV Bible clip for families.',
                    'video_type' => 'short',
                    'age_range' => 'Ages 3 to 8',
                    'source' => 'admin',
                    'status' => 'published',
                    'published_at' => now()->subMinutes($index),
                    'published_public_at' => now()->subMinutes($index),
                    'published_for_members_at' => now()->subMinutes($index),
                    'thumbnail_path' => $thumbPath,
                    'youtube_id' => 'SCREEN'.str_pad((string) ($index + 1), 7, '0', STR_PAD_LEFT),
                ],
            );
        }
    }

    private function letterPageWebp(string $title, int $page, int $hueSeed): string
    {
        $image = imagecreatetruecolor(self::LETTER_WIDTH, self::LETTER_HEIGHT);
        $paper = imagecolorallocate($image, 252, 248, 240);
        $ink = imagecolorallocate($image, 43, 29, 20);
        $accent = imagecolorallocate($image, 46 + ($hueSeed * 11) % 80, 120, 200);
        imagefilledrectangle($image, 0, 0, self::LETTER_WIDTH, self::LETTER_HEIGHT, $paper);
        imagerectangle($image, 24, 24, self::LETTER_WIDTH - 25, self::LETTER_HEIGHT - 25, $ink);
        imagestring($image, 5, 48, 48, substr($title, 0, 28), $ink);
        imagestring($image, 3, 48, 90, 'Page '.$page.' — US Letter preview', $accent);

        for ($line = 0; $line < 8; $line++) {
            $y = 140 + ($line * 72);
            imageline($image, 48, $y, self::LETTER_WIDTH - 48, $y, imagecolorallocate($image, 210, 200, 190));
        }

        imagefilledellipse($image, 200, 620, 120, 120, imagecolorallocate($image, 255, 214, 165));
        imagestring($image, 4, 48, self::LETTER_HEIGHT - 80, 'The Light of the World Gospel', $ink);

        return $this->encodeWebp($image);
    }

    private function shortThumbnailWebp(string $title, int $number): string
    {
        $image = imagecreatetruecolor(self::SHORT_WIDTH, self::SHORT_HEIGHT);
        $top = imagecolorallocate($image, 30 + ($number * 7) % 60, 90, 160);
        $bottom = imagecolorallocate($image, 46, 181, 229);
        for ($y = 0; $y < self::SHORT_HEIGHT; $y++) {
            $blend = $y / self::SHORT_HEIGHT;
            $r = (int) ((1 - $blend) * (($top >> 16) & 0xFF) + $blend * (($bottom >> 16) & 0xFF));
            $g = (int) ((1 - $blend) * (($top >> 8) & 0xFF) + $blend * (($bottom >> 8) & 0xFF));
            $b = (int) ((1 - $blend) * ($top & 0xFF) + $blend * ($bottom & 0xFF));
            $color = imagecolorallocate($image, $r, $g, $b);
            imageline($image, 0, $y, self::SHORT_WIDTH, $y, $color);
        }
        $ink = imagecolorallocate($image, 255, 255, 255);
        imagestring($image, 5, 24, self::SHORT_HEIGHT - 120, 'Short '.$number, $ink);
        imagestring($image, 3, 24, self::SHORT_HEIGHT - 90, substr($title, 0, 22), $ink);

        return $this->encodeWebp($image);
    }

    /**
     * @param  \GdImage  $image
     */
    private function encodeWebp($image): string
    {
        ob_start();
        imagewebp($image, null, 85);
        $bytes = ob_get_clean() ?: '';
        imagedestroy($image);

        if ($bytes === '') {
            throw new \RuntimeException('Could not encode WebP preview for screenshot seeding.');
        }

        return $bytes;
    }
}
