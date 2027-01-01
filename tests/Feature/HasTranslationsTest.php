<?php

use App\Models\AudioTrack;
use App\Models\Book;
use App\Models\EmailCopy;
use App\Models\Episode;
use App\Models\LeadMagnet;
use App\Models\LinkInBioLink;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Models\Series;
use App\Models\Story;
use App\Support\I18n;
use Database\Seeders\PublicContentTranslationsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsPrintableFixtures;

uses(RefreshDatabase::class, BuildsPrintableFixtures::class);

beforeEach(function (): void {
    Storage::fake('local');
    Storage::fake('public');
    app()->setLocale('en');
});

afterEach(function (): void {
    app()->setLocale('en');
});

/**
 * @return list<string>
 */
function translatableTables(): array
{
    return [
        'episodes',
        'series',
        'stories',
        'printables',
        'printable_files',
        'audio_tracks',
        'books',
        'lead_magnets',
        'email_copies',
        'link_in_bio_links',
    ];
}

it('adds nullable translations columns to all ten public content tables and reverses cleanly', function (): void {
    $migrationPath = database_path('migrations/2027_01_01_193354_add_translations_to_public_content_tables.php');
    $migration = require $migrationPath;

    foreach (translatableTables() as $table) {
        expect(Schema::hasTable($table))->toBeTrue();
        expect(Schema::hasColumn($table, 'translations'))->toBeTrue();

        $column = collect(Schema::getColumns($table))->firstWhere('name', 'translations');
        expect($column)->not->toBeNull();
        expect($column['nullable'])->toBeTrue();
    }

    // Re-running up() is a safe no-op.
    $migration->up();

    $migration->down();
    foreach (translatableTables() as $table) {
        expect(Schema::hasColumn($table, 'translations'))->toBeFalse();
    }

    // Re-running down() is a safe no-op.
    $migration->down();

    $migration->up();
    foreach (translatableTables() as $table) {
        expect(Schema::hasColumn($table, 'translations'))->toBeTrue();
    }
});

it('resolves translated values with English fallback and leaves raw attributes untouched', function (): void {
    $episode = Episode::factory()->published()->create([
        'slug' => 'calm-rainbow',
        'title' => 'Noah and the Rainbow',
        'summary' => 'God kept His promise.',
        'parent_questions' => ['What colors did Noah see?'],
    ]);
    $episode->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'Noé e o Arco-Íris',
                'summary' => '   ',
                'parent_questions' => ['Que cores Noé viu?'],
            ],
            'es' => [
                'title' => 'Noé y el Arca',
                'summary' => '',
                'bible_reference' => null,
                'parent_questions' => [],
            ],
        ],
    ])->save();

    $fresh = $episode->fresh();

    expect($fresh->translated('title', 'pt-BR'))->toBe('Noé e o Arco-Íris')
        ->and($fresh->translated('summary', 'pt-BR'))->toBe('God kept His promise.')
        ->and($fresh->translated('parent_questions', 'pt-BR'))->toBe(['Que cores Noé viu?'])
        ->and($fresh->translated('title', 'es'))->toBe('Noé y el Arca')
        ->and($fresh->translated('summary', 'es'))->toBe('God kept His promise.')
        ->and($fresh->translated('parent_questions', 'es'))->toBe(['What colors did Noah see?'])
        ->and($fresh->translated('title', 'pt-PT'))->toBe('Noé e o Arco-Íris')
        ->and($fresh->translated('title', 'es-419'))->toBe('Noé y el Arca')
        ->and($fresh->translated('title', 'fr-FR'))->toBe('Noah and the Rainbow')
        ->and($fresh->translated('title', 'en'))->toBe('Noah and the Rainbow')
        // Raw Admin attributes remain untouched.
        ->and($fresh->title)->toBe('Noah and the Rainbow')
        ->and($fresh->summary)->toBe('God kept His promise.')
        ->and($fresh->toArray()['title'])->toBe('Noah and the Rainbow');

    app()->setLocale('pt-BR');
    expect($fresh->translated('title'))->toBe('Noé e o Arco-Íris');
});

it('casts translations and supports translated() on all ten models without adding translations to fillable', function (): void {
    $series = new Series;
    $story = new Story;
    $episode = new Episode;
    $printable = new Printable;
    $printableFile = new PrintableFile;
    $audioTrack = new AudioTrack;
    $book = new Book;
    $leadMagnet = new LeadMagnet;
    $emailCopy = new EmailCopy;
    $linkInBio = new LinkInBioLink;

    $models = [
        [$series, 'title'],
        [$story, 'title'],
        [$episode, 'title'],
        [$printable, 'title'],
        [$printableFile, 'label'],
        [$audioTrack, 'title'],
        [$book, 'title'],
        [$leadMagnet, 'title'],
        [$emailCopy, 'subject'],
        [$linkInBio, 'label'],
    ];

    foreach ($models as [$model, $field]) {
        expect($model->getFillable())->not->toContain('translations');
        expect($model->getCasts())->toHaveKey('translations', 'array');

        $model->forceFill([
            $field => 'English Text',
            'translations' => [
                'pt-BR' => [$field => 'Texto em Português'],
                'es' => [$field => 'Texto en Español'],
            ],
        ]);

        expect($model->translated($field, 'pt-BR'))->toBe('Texto em Português')
            ->and($model->translated($field, 'es'))->toBe('Texto en Español')
            ->and($model->translated($field, 'en'))->toBe('English Text')
            ->and($model->{$field})->toBe('English Text');
    }
});

it('negotiates API locale statelessly across bootstrap, episodes, stories, audio, and printables', function (): void {
    $series = Series::factory()->create([
        'slug' => 'genesis',
        'title' => 'Genesis',
        'testament' => 'old',
        'description' => 'Beginnings in English.',
    ]);
    $series->forceFill([
        'translations' => [
            'pt-BR' => ['title' => 'Gênesis', 'description' => 'Começos em português.'],
            'es' => ['title' => 'Génesis', 'description' => 'Comienzos en español.'],
        ],
    ])->save();

    $story = Story::factory()->published()->create([
        'series_id' => $series->id,
        'slug' => 'noahs-rainbow',
        'title' => 'Noah and the Rainbow',
        'bible_reference' => 'Genesis 9:13',
        'verse_text' => 'I have placed my rainbow in the clouds.',
        'seo_description' => 'A gentle promise story.',
        'body' => 'God placed a bright rainbow in the sky.',
    ]);
    $story->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'Noé e o Arco-Íris',
                'bible_reference' => 'Gênesis 9:13',
                'verse_text' => 'Coloquei meu arco-íris nas nuvens.',
                'seo_description' => 'Uma história suave de promessa.',
                'body' => 'Deus colocou um lindo arco-íris no céu.',
            ],
            'es' => [
                'title' => 'Noé y el Arcoíris',
                'bible_reference' => 'Génesis 9:13',
                'verse_text' => 'He puesto mi arcoíris en las nubes.',
                'seo_description' => 'Una tierna historia de promesa.',
                'body' => 'Dios puso un hermoso arcoíris en el cielo.',
            ],
        ],
    ])->save();

    $episode = Episode::factory()->published()->create([
        'series_id' => $series->id,
        'story_id' => $story->id,
        'slug' => 'ep-noahs-rainbow',
        'title' => 'Noah and the Rainbow',
        'youtube_id' => 'dQw4w9WgXcQ',
        'summary' => 'A calm retelling.',
        'bible_reference' => 'Genesis 9:13',
        'verse_text' => 'My rainbow in the clouds.',
        'parent_questions' => ['What promise did God make?'],
    ]);
    $episode->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'Noé e o Arco-Íris (Episódio)',
                'summary' => 'Uma narrativa calma.',
                'bible_reference' => 'Gênesis 9:13',
                'verse_text' => 'Meu arco-íris nas nuvens.',
                'parent_questions' => ['Qual promessa Deus fez?'],
            ],
            'es' => [
                'title' => 'Noé y el Arcoíris (Episodio)',
                'summary' => 'Un relato tranquilo.',
                'bible_reference' => 'Génesis 9:13',
                'verse_text' => 'Mi arcoíris en las nubes.',
                'parent_questions' => ['¿Qué promesa hizo Dios?'],
            ],
        ],
    ])->save();

    $book = Book::query()->create([
        'slug' => 'heart-peace-journal',
        'title' => 'Heart Peace Journal',
        'subtitle' => 'Calm devotions',
        'description' => 'Gentle scripture pages.',
        'external_url' => 'https://example.com/book',
        'status' => 'published',
        'published_at' => now()->subDay(),
    ]);
    $book->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'Diário de Paz do Coração',
                'subtitle' => 'Devocionais calmos',
                'description' => 'Páginas suaves de leitura.',
            ],
            'es' => [
                'title' => 'Diario de Paz del Corazón',
                'subtitle' => 'Devocionales tranquilos',
                'description' => 'Páginas suaves para la familia.',
            ],
        ],
    ])->save();

    Storage::disk('local')->put('audio/calm-rainbow.mp3', 'mp3-data');
    $asset = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => 'audio/calm-rainbow.mp3',
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 8,
    ]);
    $track = AudioTrack::query()->create([
        'slug' => 'calm-rainbow',
        'title' => 'Calm Rainbow Lullaby',
        'episode_id' => $episode->id,
        'asset_id' => $asset->id,
        'duration_seconds' => 180,
        'category' => 'bedtime',
        'status' => 'published',
        'published_at' => now()->subDay(),
    ]);
    $track->forceFill([
        'translations' => [
            'pt-BR' => ['title' => 'Canção do Arco-Íris'],
            'es' => ['title' => 'Canción del Arcoíris'],
        ],
    ])->save();

    $printable = $this->seedPrintableFixture([
        'slug' => 'rainbow-pack',
        'title' => 'Rainbow Coloring Pack',
        'summary' => 'A peaceful rainbow sheet.',
        'description' => 'Full description in English.',
        'verse_reference' => 'Genesis 9:13',
        'access' => 'free',
    ]);
    $printable->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'Pacote de Colorir do Arco-Íris',
                'summary' => 'Uma folha calma do arco-íris.',
                'description' => 'Descrição completa em português.',
                'verse_reference' => 'Gênesis 9:13',
            ],
            'es' => [
                'title' => 'Paquete para Colorear del Arcoíris',
                'summary' => 'Una hoja tranquila del arcoíris.',
                'description' => 'Descripción completa en español.',
                'verse_reference' => 'Génesis 9:13',
            ],
        ],
    ])->save();

    // Accept-Language: pt-BR (stateless: no lotw_locale cookie set)
    $ptBootstrap = $this->withHeaders(['Accept-Language' => 'pt-BR'])
        ->getJson('/api/v1/app/bootstrap')
        ->assertOk()
        ->assertCookieMissing(I18n::COOKIE_NAME);

    $ptBootstrap
        ->assertJsonPath('catalog.episodes.0.slug', 'ep-noahs-rainbow')
        ->assertJsonPath('catalog.episodes.0.youtube_id', 'dQw4w9WgXcQ')
        ->assertJsonPath('catalog.episodes.0.title', 'Noé e o Arco-Íris (Episódio)')
        ->assertJsonPath('catalog.episodes.0.summary', 'Uma narrativa calma.')
        ->assertJsonPath('catalog.episodes.0.category', 'Gênesis')
        ->assertJsonPath('catalog.episodes.0.wonder_question', 'Qual promessa Deus fez?')
        ->assertJsonPath('catalog.stories.0.slug', 'noahs-rainbow')
        ->assertJsonPath('catalog.stories.0.book_slug', 'genesis')
        ->assertJsonPath('catalog.stories.0.testament', 'old')
        ->assertJsonPath('catalog.stories.0.title', 'Noé e o Arco-Íris')
        ->assertJsonPath('catalog.stories.0.book_title', 'Gênesis')
        ->assertJsonPath('catalog.stories.0.body', 'Deus colocou um lindo arco-íris no céu.')
        ->assertJsonPath('catalog.audioTracks.0.slug', 'calm-rainbow')
        ->assertJsonPath('catalog.audioTracks.0.title', 'Canção do Arco-Íris')
        ->assertJsonPath('catalog.audioTracks.0.description', 'Uma narrativa calma.')
        ->assertJsonPath('catalog.printables.0.slug', 'rainbow-pack')
        ->assertJsonPath('catalog.printables.0.title', 'Pacote de Colorir do Arco-Íris')
        ->assertJsonPath('catalog.printables.0.summary', 'Uma folha calma do arco-íris.');

    // Weighted Accept-Language: es-419,es;q=0.9,en;q=0.5
    $esStories = $this->withHeaders(['Accept-Language' => 'es-419,es;q=0.9,en;q=0.5'])
        ->getJson('/api/v1/app/stories')
        ->assertOk()
        ->assertCookieMissing(I18n::COOKIE_NAME);

    $esStories
        ->assertJsonPath('stories.0.slug', 'noahs-rainbow')
        ->assertJsonPath('stories.0.title', 'Noé y el Arcoíris')
        ->assertJsonPath('stories.0.summary', 'Una tierna historia de promesa.')
        ->assertJsonPath('books.0.slug', 'heart-peace-journal')
        ->assertJsonPath('books.0.title', 'Diario de Paz del Corazón')
        ->assertJsonPath('books.0.subtitle', 'Devocionales tranquilos');

    // ?lang=pt-BR overrides Accept-Language: es-419
    $this->withHeaders(['Accept-Language' => 'es-419'])
        ->getJson('/api/v1/app/episodes?lang=pt-BR')
        ->assertOk()
        ->assertCookieMissing(I18n::COOKIE_NAME)
        ->assertJsonPath('episodes.0.title', 'Noé e o Arco-Íris (Episódio)')
        ->assertJsonPath('episodes.0.youtube_id', 'dQw4w9WgXcQ');

    // Unsupported leading tag skipped for next weighted match
    $this->withHeaders(['Accept-Language' => 'fr-FR,pt-PT;q=0.8,en;q=0.5'])
        ->getJson('/api/v1/app/printables')
        ->assertOk()
        ->assertJsonPath('printables.0.slug', 'rainbow-pack')
        ->assertJsonPath('printables.0.title', 'Pacote de Colorir do Arco-Íris');

    // q=0 tag excluded
    $this->withHeaders(['Accept-Language' => 'pt-BR;q=0,es;q=0.7,en;q=0.5'])
        ->getJson('/api/v1/app/audio')
        ->assertOk()
        ->assertJsonPath('audioTracks.0.slug', 'calm-rainbow')
        ->assertJsonPath('audioTracks.0.title', 'Canción del Arcoíris');

    // Invalid Accept-Language falls back to English
    $this->withHeaders(['Accept-Language' => 'xx-YY'])
        ->getJson('/api/v1/app/episodes')
        ->assertOk()
        ->assertJsonPath('episodes.0.slug', 'ep-noahs-rainbow')
        ->assertJsonPath('episodes.0.title', 'Noah and the Rainbow');

    // Invalid ?lang= overrides to English cleanly
    $this->withHeaders(['Accept-Language' => 'pt-BR'])
        ->getJson('/api/v1/app/episodes?lang=xx-YY')
        ->assertOk()
        ->assertJsonPath('episodes.0.title', 'Noah and the Rainbow');
});

it('serves translated model fields on public web controllers while preserving slugs and IDs', function (): void {
    $series = Series::factory()->create([
        'slug' => 'genesis',
        'title' => 'Genesis',
        'testament' => 'old',
        'description' => 'Beginnings.',
    ]);
    $series->forceFill([
        'translations' => [
            'pt-BR' => ['title' => 'Gênesis', 'description' => 'Começos.'],
        ],
    ])->save();

    $story = Story::factory()->published()->create([
        'series_id' => $series->id,
        'slug' => 'light-shines',
        'title' => 'The Light Shines',
        'bible_reference' => 'Genesis 1:3',
        'body' => 'And there was light.',
    ]);
    $story->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'A Luz Brilha',
                'bible_reference' => 'Gênesis 1:3',
                'body' => 'E houve luz.',
            ],
        ],
    ])->save();

    $episode = Episode::factory()->published()->create([
        'series_id' => $series->id,
        'story_id' => $story->id,
        'slug' => 'ep-light-shines',
        'title' => 'The Light Shines',
        'summary' => 'God made light.',
        'youtube_id' => 'xyz987ABC11',
    ]);
    $episode->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'A Luz Brilha (Ep)',
                'summary' => 'Deus criou a luz.',
            ],
        ],
    ])->save();

    $printable = $this->seedPrintableFixture([
        'slug' => 'light-sheet',
        'title' => 'Light Sheet',
        'summary' => 'Color the light.',
        'episode_id' => $episode->id,
        'access' => 'free',
    ]);
    $printable->forceFill([
        'translations' => [
            'pt-BR' => [
                'title' => 'Folha da Luz',
                'summary' => 'Pinte a luz.',
            ],
        ],
    ])->save();

    $this->withUnencryptedCookie(I18n::COOKIE_NAME, 'pt-BR')
        ->get('/episodes/ep-light-shines')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Episodes/Show')
            ->where('episode.slug', 'ep-light-shines')
            ->where('episode.youtubeId', 'xyz987ABC11')
            ->where('episode.title', 'A Luz Brilha (Ep)')
            ->where('episode.summary', 'Deus criou a luz.')
            ->where('episode.series.slug', 'genesis')
            ->where('episode.series.title', 'Gênesis')
        );

    $this->withUnencryptedCookie(I18n::COOKIE_NAME, 'pt-BR')
        ->get('/stories/genesis/light-shines')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Stories/Show')
            ->where('series.slug', 'genesis')
            ->where('series.title', 'Gênesis')
            ->where('story.slug', 'light-shines')
            ->where('story.title', 'A Luz Brilha')
            ->where('story.body', 'E houve luz.')
        );

    $this->withUnencryptedCookie(I18n::COOKIE_NAME, 'pt-BR')
        ->get('/printables/light-sheet')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Printables/Show')
            ->where('printable.slug', 'light-sheet')
            ->where('printable.title', 'Folha da Luz')
            ->where('printable.summary', 'Pinte a luz.')
            ->where('printable.episode.slug', 'ep-light-shines')
            ->where('printable.episode.title', 'A Luz Brilha (Ep)')
        );
});

it('seeds idempotent pt-BR and es translations for /episodes without touching English columns or leaking NIrV', function () {
    $ephesians = Series::query()->create([
        'slug' => 'ephesians',
        'title' => 'Ephesians',
        'testament' => 'new',
        'sort' => 1,
    ]);
    $psalm = Series::query()->create([
        'slug' => 'psalm',
        'title' => 'Psalms',
        'testament' => 'old',
        'sort' => 2,
    ]);

    $tender = Episode::query()->create([
        'series_id' => $ephesians->id,
        'slug' => 'tender-hands-today-calm-morning-bible-meditation-for-kids',
        'title' => 'Tender Hands Today | Calm Morning Bible Meditation for Kids',
        'summary' => 'Kind hands. Bible reference: Ephesians 4:32 (NIrV)',
        'bible_reference' => 'Ephesians 4:32',
        'age_range' => 'Ages 3 to 8',
        'video_type' => 'episode',
        'youtube_id' => 'R23NnLNR6C4',
        'status' => 'published',
        'published_at' => now()->subDay(),
        'published_public_at' => now()->subDay(),
    ]);
    $stars = Episode::query()->create([
        'series_id' => $psalm->id,
        'slug' => 'stars-over-galilee-calm-bedtime-bible-meditation-for-kids',
        'title' => 'Stars Over Galilee | Calm Bedtime Bible Meditation for Kids',
        'summary' => 'Rest safely. Bible reference: Psalm 4:8 (NIrV)',
        'bible_reference' => 'Psalm 4:8',
        'age_range' => 'Ages 3 to 8',
        'video_type' => 'episode',
        'youtube_id' => 'xSvuEHdzrII',
        'status' => 'published',
        'published_at' => now()->subDays(2),
        'published_public_at' => now()->subDays(2),
    ]);

    $seeder = new PublicContentTranslationsSeeder;
    $seeder->run();
    expect(PublicContentTranslationsSeeder::$lastCounts)
        ->toBe(['seriesUpdated' => 2, 'episodesUpdated' => 2]);

    // Second run is strictly idempotent.
    $seeder->run();
    expect(PublicContentTranslationsSeeder::$lastCounts)
        ->toBe(['seriesUpdated' => 0, 'episodesUpdated' => 0]);

    // Raw English DB columns remain completely intact for Admin Studio.
    expect($tender->fresh()->title)->toBe('Tender Hands Today | Calm Morning Bible Meditation for Kids')
        ->and($tender->fresh()->age_range)->toBe('Ages 3 to 8')
        ->and($ephesians->fresh()->title)->toBe('Ephesians');

    // /episodes renders pt-BR translations cleanly with zero NIrV/Biblica.
    $this->withUnencryptedCookie(I18n::COOKIE_NAME, 'pt-BR')
        ->get('/episodes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Episodes/Index')
            ->where('episodes.0.title', 'Mãos Gentis Hoje | Meditação Bíblica Matinal para Crianças')
            ->where('episodes.0.seriesTitle', 'Efésios')
            ->where('episodes.0.bibleReference', 'Efésios 4:32')
            ->where('episodes.0.ageRange', '3 a 8 anos')
            ->where('episodes.1.title', 'Estrelas Sobre a Galileia | Meditação Bíblica para Dormir')
            ->where('episodes.1.seriesTitle', 'Salmos')
            ->where('episodes.1.bibleReference', 'Salmo 4:8')
            ->where('episodes.1.ageRange', '3 a 8 anos')
        );

    // /episodes renders es translations cleanly with zero NIrV/Biblica.
    $esProps = $this->withUnencryptedCookie(I18n::COOKIE_NAME, 'es')
        ->get('/episodes')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Episodes/Index')
            ->where('episodes.0.title', 'Manos Amables Hoy | Meditación Bíblica de la Mañana para Niños')
            ->where('episodes.0.seriesTitle', 'Efesios')
            ->where('episodes.0.bibleReference', 'Efesios 4:32')
            ->where('episodes.0.ageRange', '3 a 8 años')
            ->where('episodes.1.bibleReference', 'Salmo 4:8')
        )
        ->viewData('page')['props']['episodes'];

    expect(json_encode($esProps, JSON_UNESCAPED_UNICODE))->not->toMatch('/NIrV|Biblica/i');
});
