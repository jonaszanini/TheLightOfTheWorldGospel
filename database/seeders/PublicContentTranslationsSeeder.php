<?php

namespace Database\Seeders;

use App\Models\Episode;
use App\Models\Series;
use Illuminate\Database\Seeder;

/**
 * Idempotent seeder populating additive `translations` JSON (`pt-BR`, `es`)
 * for public Series and Episode rows rendered on `/episodes`.
 *
 * Rules:
 * - Matches strictly by canonical `slug` (with `youtube_id` fallback for episodes).
 * - Never modifies existing English columns.
 * - Merges non-destructively into existing `translations` JSON so custom keys are preserved.
 * - Zero `NIrV` / `Biblica` attributions in `pt-BR` or `es`.
 */
class PublicContentTranslationsSeeder extends Seeder
{
    /**
     * @var array{seriesUpdated: int, episodesUpdated: int}
     */
    public static array $lastCounts = [
        'seriesUpdated' => 0,
        'episodesUpdated' => 0,
    ];

    public function run(): void
    {
        $seriesUpdated = 0;
        foreach (self::seriesTranslations() as $slug => $locales) {
            $series = Series::query()->where('slug', $slug)->first();
            if (! $series) {
                continue;
            }

            $existing = is_array($series->translations) ? $series->translations : [];
            $merged = self::mergeTranslations($existing, $locales);

            if ($merged !== $existing) {
                $series->translations = $merged;
                $series->save();
                $seriesUpdated++;
            }
        }

        $episodesUpdated = 0;
        foreach (self::episodeTranslations() as $entry) {
            $episode = Episode::query()
                ->where('slug', $entry['slug'])
                ->first();

            if (! $episode && ! empty($entry['youtube_id'])) {
                $episode = Episode::query()
                    ->where('youtube_id', $entry['youtube_id'])
                    ->first();
            }

            if (! $episode) {
                continue;
            }

            $existing = is_array($episode->translations) ? $episode->translations : [];
            $merged = self::mergeTranslations($existing, $entry['locales']);

            if ($merged !== $existing) {
                $episode->translations = $merged;
                $episode->save();
                $episodesUpdated++;
            }
        }

        self::$lastCounts = [
            'seriesUpdated' => $seriesUpdated,
            'episodesUpdated' => $episodesUpdated,
        ];
    }

    /**
     * Merge locale maps safely without wiping unrelated locales or keys.
     *
     * @param  array<string, mixed>  $existing
     * @param  array<string, array<string, string>>  $incoming
     * @return array<string, mixed>
     */
    private static function mergeTranslations(array $existing, array $incoming): array
    {
        $merged = $existing;
        foreach ($incoming as $locale => $fields) {
            $currentLocale = isset($merged[$locale]) && is_array($merged[$locale])
                ? $merged[$locale]
                : [];
            $merged[$locale] = array_merge($currentLocale, $fields);
        }

        return $merged;
    }

    /**
     * @return array<string, array<string, array<string, string>>>
     */
    private static function seriesTranslations(): array
    {
        return [
            'genesis' => [
                'pt-BR' => ['title' => 'Gênesis'],
                'es' => ['title' => 'Génesis'],
            ],
            'matthew' => [
                'pt-BR' => ['title' => 'Mateus'],
                'es' => ['title' => 'Mateo'],
            ],
            'luke' => [
                'pt-BR' => ['title' => 'Lucas'],
                'es' => ['title' => 'Lucas'],
            ],
            'joshua' => [
                'pt-BR' => ['title' => 'Josué'],
                'es' => ['title' => 'Josué'],
            ],
            'samuel' => [
                'pt-BR' => ['title' => '1 Samuel'],
                'es' => ['title' => '1 Samuel'],
            ],
            'psalm' => [
                'pt-BR' => ['title' => 'Salmos'],
                'es' => ['title' => 'Salmos'],
            ],
            'psalms' => [
                'pt-BR' => ['title' => 'Salmos'],
                'es' => ['title' => 'Salmos'],
            ],
            'lamentations' => [
                'pt-BR' => ['title' => 'Lamentações'],
                'es' => ['title' => 'Lamentaciones'],
            ],
            'mark' => [
                'pt-BR' => ['title' => 'Marcos'],
                'es' => ['title' => 'Marcos'],
            ],
            'john' => [
                'pt-BR' => ['title' => 'João'],
                'es' => ['title' => 'Juan'],
            ],
            'ephesians' => [
                'pt-BR' => ['title' => 'Efésios'],
                'es' => ['title' => 'Efesios'],
            ],
            'colossians' => [
                'pt-BR' => ['title' => 'Colossenses'],
                'es' => ['title' => 'Colosenses'],
            ],
            'thessalonians' => [
                'pt-BR' => ['title' => '1 Tessalonicenses'],
                'es' => ['title' => '1 Tesalonicenses'],
            ],
            'hebrews' => [
                'pt-BR' => ['title' => 'Hebreus'],
                'es' => ['title' => 'Hebreos'],
            ],
        ];
    }

    /**
     * @return list<array{slug: string, youtube_id: string, locales: array<string, array<string, string>>}>
     */
    private static function episodeTranslations(): array
    {
        $ptAge = '3 a 8 anos';
        $esAge = '3 a 8 años';

        return [
            // --- Long-form Episodes (19) ---
            [
                'slug' => 'why-did-god-rest-calm-bible-story-for-kids',
                'youtube_id' => 'x0OVlwKFsWQ',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'A História da Criação para Crianças | História Bíblica Calma',
                        'summary' => "No princípio o mundo era escuro e vazio. Então Deus disse: \"Haja luz.\" Mas por que Deus descansou no sétimo dia?\nUma história bíblica animada, calma e acolhedora para crianças e famílias, inspirada em Gênesis 1:1–2:3.",
                        'bible_reference' => 'Gênesis 1:1–2:3',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'La Historia de la Creación para Niños | Historia Bíblica Tranquila',
                        'summary' => "Al principio el mundo estaba oscuro y vacío. Entonces Dios dijo: \"Que haya luz.\" ¿Y por qué descansó Dios el séptimo día?\nUna historia bíblica animada, suave y tranquila para niños y familias, inspirada en Génesis 1:1–2:3.",
                        'bible_reference' => 'Génesis 1:1–2:3',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'josephs-dream-calm-bible-story-for-kids',
                'youtube_id' => 'KRICBime4Kw',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'O Sonho de José | História Bíblica Calma de Natal',
                        'summary' => 'Uma história bíblica animada, calma e acolhedora para crianças e famílias sobre o sonho de José, inspirada em Mateus 1:18–25.',
                        'bible_reference' => 'Mateus 1:18–25',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'El Sueño de José | Historia Bíblica Tranquila de Navidad',
                        'summary' => 'Una historia bíblica animada, suave y tranquila para niños y familias sobre el sueño de José, inspirada en Mateo 1:18–25.',
                        'bible_reference' => 'Mateo 1:18–25',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'can-your-family-get-all-4-right-calm-bible-quiz-for-kids',
                'youtube_id' => 'ZMt9QyARqvs',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Sua Família Acerta as 4? Quiz Bíblico Calmo para Crianças',
                        'summary' => "Um quiz bíblico em família sobre quatro histórias de Lucas 1.\nLucas 1:13, Lucas 1:31–32, Lucas 1:41 e Lucas 1:63–64.",
                        'bible_reference' => 'Lucas 1:13, 1:31–32, 1:41, 1:63–64',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Puede Tu Familia Acertar las 4? Quiz Bíblico Tranquilo',
                        'summary' => "Un quiz bíblico en familia sobre cuatro historias de Lucas 1.\nLucas 1:13, Lucas 1:31–32, Lucas 1:41 y Lucas 1:63–64.",
                        'bible_reference' => 'Lucas 1:13, 1:31–32, 1:41, 1:63–64',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'zechariahs-voice-came-back-calm-bible-story-for-kids',
                'youtube_id' => '9BJX8vlYWcM',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'O Nascimento de João (Zacarias Volta a Falar!) | História Calma',
                        'summary' => 'Uma história bíblica animada, calma e acolhedora para crianças e famílias sobre o nascimento de João Batista, inspirada em Lucas 1:57–80.',
                        'bible_reference' => 'Lucas 1:57–80',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'El Nacimiento de Juan (¡Zacarías Vuelve a Hablar!) | Historia Tranquila',
                        'summary' => 'Una historia bíblica animada, suave y tranquila para niños y familias sobre el nacimiento de Juan el Bautista, inspirada en Lucas 1:57–80.',
                        'bible_reference' => 'Lucas 1:57–80',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-a-baby-jumped-for-joy-calm-bible-story-for-kids',
                'youtube_id' => 'S1JLt999bIY',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Maria Visita Isabel (Por que o Bebê Saltou de Alegria) | História Calma',
                        'summary' => 'Uma história bíblica animada, calma e acolhedora para crianças e famílias sobre a visita de Maria a Isabel, inspirada em Lucas 1:39–56.',
                        'bible_reference' => 'Lucas 1:39–56',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'María Visita a Elisabet (Por Qué el Bebé Saltó de Alegría)',
                        'summary' => 'Una historia bíblica animada, suave y tranquila para niños y familias sobre la visita de María a Elisabet, inspirada en Lucas 1:39–56.',
                        'bible_reference' => 'Lucas 1:39–56',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-an-angel-visited-mary-calm-bible-story-for-kids',
                'youtube_id' => 'LJsZ76rSiDM',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Maria e o Anjo Gabriel | História Bíblica Calma para Dormir',
                        'summary' => 'Uma história bíblica animada, calma e acolhedora para crianças e famílias sobre Maria e o anjo Gabriel, inspirada em Lucas 1:26–38.',
                        'bible_reference' => 'Lucas 1:26–38',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'María y el Ángel Gabriel | Historia Bíblica Tranquila para Dormir',
                        'summary' => 'Una historia bíblica animada, suave y tranquila para niños y familias sobre María y el ángel Gabriel, inspirada en Lucas 1:26–38.',
                        'bible_reference' => 'Lucas 1:26–38',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-zechariah-couldnt-speak-calm-bible-story-for-kids',
                'youtube_id' => 'cr03WpO63Og',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Zacarias e o Anjo | História Bíblica Calma para Dormir',
                        'summary' => 'Uma história bíblica animada, calma e acolhedora para crianças e famílias sobre Zacarias e o anjo Gabriel, inspirada em Lucas 1:5–25.',
                        'bible_reference' => 'Lucas 1:5–25',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Zacarías y el Ángel | Historia Bíblica Tranquila para Dormir',
                        'summary' => 'Una historia bíblica animada, suave y tranquila para niños y familias sobre Zacarías y el ángel Gabriel, inspirada en Lucas 1:5–25.',
                        'bible_reference' => 'Lucas 1:5–25',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'tender-hands-today-calm-morning-bible-meditation-for-kids',
                'youtube_id' => 'R23NnLNR6C4',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Mãos Gentis Hoje | Meditação Bíblica Matinal para Crianças',
                        'summary' => "Prepare-se para um dia de mãos gentis e um coração bondoso nesta meditação bíblica matinal tranquila.\nReferência bíblica: Efésios 4:32.",
                        'bible_reference' => 'Efésios 4:32',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Manos Amables Hoy | Meditación Bíblica de la Mañana para Niños',
                        'summary' => "Prepárate para un día de manos amables y un corazón bondadoso con esta meditación bíblica tranquila de la mañana.\nReferencia bíblica: Efesios 4:32.",
                        'bible_reference' => 'Efesios 4:32',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'kindness-tonight-calm-bedtime-bible-meditation-for-kids',
                'youtube_id' => '3T9CloBNALI',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Bondade Esta Noite | Meditação Bíblica Calma para Dormir',
                        'summary' => "Lembre das atitudes gentis que você compartilhou hoje nesta meditação bíblica tranquila para a hora de dormir.\nReferência bíblica: Lucas 6:31 e Hebreus 13:16.",
                        'bible_reference' => 'Lucas 6:31 e Hebreus 13:16',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Bondad Esta Noche | Meditación Bíblica Tranquila para Dormir',
                        'summary' => "Recuerda los gestos amables que compartiste hoy en esta meditación bíblica suave para la hora de dormir.\nReferencia bíblica: Lucas 6:31 y Hebreos 13:16.",
                        'bible_reference' => 'Lucas 6:31 y Hebreos 13:16',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'stars-over-galilee-calm-bedtime-bible-meditation-for-kids',
                'youtube_id' => 'xSvuEHdzrII',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Estrelas Sobre a Galileia | Meditação Bíblica para Dormir',
                        'summary' => "Descanse junto ao mar tranquilo sob as estrelas e lembre que Deus cuida de você em segurança.\nReferência bíblica: Salmo 4:8.",
                        'bible_reference' => 'Salmo 4:8',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Estrellas Sobre Galilea | Meditación Bíblica para Dormir',
                        'summary' => "Descansa junto al mar tranquilo bajo las estrellas y recuerda que Dios te guarda en paz.\nReferencia bíblica: Salmo 4:8.",
                        'bible_reference' => 'Salmo 4:8',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'the-shepherds-and-baby-jesus-calm-christmas-bible-story',
                'youtube_id' => 'VD1oYyRl5lk',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Os Pastores e o Menino Jesus | História Bíblica Calma de Natal',
                        'summary' => "Por que Deus contou primeiro aos pastores?\nOs pastores e os anjos: uma história bíblica animada e tranquila para crianças e famílias, inspirada em Lucas 2:8–20.",
                        'bible_reference' => 'Lucas 2:8–20',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Los Pastores y el Niño Jesús | Historia Bíblica Tranquila de Navidad',
                        'summary' => "¿Por qué Dios les dio primero la noticia a los pastores?\nLos pastores y los ángeles: una historia bíblica animada y tranquila para niños y familias, inspirada en Lucas 2:8–20.",
                        'bible_reference' => 'Lucas 2:8–20',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'god-is-with-me-calm-morning-bible-meditation-for-kids',
                'youtube_id' => 'ztB7JFEBwXY',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Deus Está Comigo | Meditação Bíblica Matinal para Crianças',
                        'summary' => "Comece o dia com coragem e calma, sabendo que Deus está com você por onde você for.\nReferência bíblica: Josué 1:9.",
                        'bible_reference' => 'Josué 1:9',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Dios Está Conmigo | Meditación Bíblica de la Mañana para Niños',
                        'summary' => "Empieza el día con valentía y calma, sabiendo que Dios está contigo dondequiera que vayas.\nReferencia bíblica: Josué 1:9.",
                        'bible_reference' => 'Josué 1:9',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'a-listening-heart-calm-morning-bible-meditation-for-kids',
                'youtube_id' => 'Rn4tXzwg44s',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Um Coração que Escuta | Meditação Bíblica Matinal',
                        'summary' => "Acorde devagar e prepare seu coração para ouvir com amor nesta meditação bíblica matinal tranquila.\nReferência bíblica: Colossenses 3:20 e Lucas 2:51.",
                        'bible_reference' => 'Colossenses 3:20 e Lucas 2:51',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Un Corazón que Escucha | Meditación Bíblica de la Mañana',
                        'summary' => "Despierta despacito y prepara tu corazón para escuchar con amor en esta meditación bíblica tranquila.\nReferencia bíblica: Colosenses 3:20 y Lucas 2:51.",
                        'bible_reference' => 'Colosenses 3:20 y Lucas 2:51',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'i-said-yes-today-calm-bedtime-bible-meditation-for-kids',
                'youtube_id' => 'KkvEHgMjlfA',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Eu Disse Sim Hoje | Meditação Bíblica Calma para Dormir',
                        'summary' => "Relembre as vezes em que você obedeceu com carinho em casa nesta meditação bíblica tranquila para dormir.\nReferência bíblica: Lucas 2:51–52 e Efésios 6:1.",
                        'bible_reference' => 'Lucas 2:51–52 e Efésios 6:1',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Hoy Dije Que Sí | Meditación Bíblica Tranquila para Dormir',
                        'summary' => "Recuerda las veces en que obedeciste con cariño en casa en esta meditación bíblica suave para dormir.\nReferencia bíblica: Lucas 2:51–52 y Efesios 6:1.",
                        'bible_reference' => 'Lucas 2:51–52 y Efesios 6:1',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'new-day-thank-you-calm-morning-bible-meditation-for-kids',
                'youtube_id' => '2QJff0kwn00',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Novo Dia, Obrigado | Meditação Bíblica Matinal para Crianças',
                        'summary' => "Comece o dia com um coração grato nesta meditação bíblica tranquila da manhã.\nReferência bíblica: Lamentações 3:23 e Marcos 1:35.",
                        'bible_reference' => 'Lamentações 3:23 e Marcos 1:35',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Nuevo Día, Gracias | Meditación Bíblica de la Mañana',
                        'summary' => "Comienza el día con un corazón agradecido en esta meditación bíblica tranquila de la mañana.\nReferencia bíblica: Lamentaciones 3:23 y Marcos 1:35.",
                        'bible_reference' => 'Lamentaciones 3:23 y Marcos 1:35',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'thank-you-tonight-calm-bedtime-bible-meditation-for-kids',
                'youtube_id' => 'fQVKLthmz4s',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Obrigado Esta Noite | Meditação Bíblica Calma para Dormir',
                        'summary' => "Feche os olhos e conte seus motivos para agradecer como estrelinhas no céu.\nReferência bíblica: Salmo 136:1 e 1 Tessalonicenses 5:18.",
                        'bible_reference' => 'Salmo 136:1 e 1 Tessalonicenses 5:18',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Gracias Esta Noche | Meditación Bíblica Tranquila para Dormir',
                        'summary' => "Cierra los ojos y cuenta tus agradecimientos como estrellitas en el cielo.\nReferencia bíblica: Salmo 136:1 y 1 Tesalonicenses 5:18.",
                        'bible_reference' => 'Salmo 136:1 y 1 Tesalonicenses 5:18',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'mary-and-josephs-trip-to-bethlehem-calm-christmas-find-it',
                'youtube_id' => 'pUp5gaAWntM',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'A Viagem de Maria e José a Belém | Jogo Calmo de Natal',
                        'summary' => "Sua família consegue encontrar todos os quinze objetos escondidos? Brinque com um jogo calmo de Natal em três cenários bíblicos.\nReferências bíblicas: Lucas 1:26–27, 1:63–64 e 2:3–5.",
                        'bible_reference' => 'Lucas 1:26–27, 1:63–64 e 2:3–5',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'El Viaje de María y José a Belén | Juego Tranquilo de Navidad',
                        'summary' => "¿Puede tu familia encontrar los quince objetos escondidos? Disfruta un juego tranquilo de Navidad en tres escenarios bíblicos.\nReferencias bíblicas: Lucas 1:26–27, 1:63–64 y 2:3–5.",
                        'bible_reference' => 'Lucas 1:26–27, 1:63–64 y 2:3–5',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'the-birth-of-jesus-calm-christmas-bible-story-for-kids',
                'youtube_id' => 'vRDPVMerwjs',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'O Nascimento de Jesus | História Bíblica Calma de Natal',
                        'summary' => "Será que alguém terá um lugar para Maria e José em Belém?\nUma história bíblica animada e tranquila para crianças e famílias, inspirada em Lucas 2:1–7.",
                        'bible_reference' => 'Lucas 2:1–7',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'El Nacimiento de Jesús | Historia Bíblica Tranquila de Navidad',
                        'summary' => "¿Habrá algún lugar para María y José en Belén?\nUna historia bíblica animada y tranquila para niños y familias, inspirada en Lucas 2:1–7.",
                        'bible_reference' => 'Lucas 2:1–7',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'christmas-bible-quiz-for-kids-calm-family-bible-time',
                'youtube_id' => 'ofhWUjZ0y44',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quiz Bíblico de Natal para Crianças | Momento em Família',
                        'summary' => "Sua família acerta as quatro perguntas da Bíblia? Participe de um quiz calmo e aconchegante sobre Mateus 1 e Lucas 1.\nReferências bíblicas: Mateus 1:24 e Lucas 1:21, 1:36–37, 1:58.",
                        'bible_reference' => 'Mateus 1:24 e Lucas 1:21, 1:36–37, 1:58',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Quiz Bíblico de Navidad para Niños | Tiempo en Familia',
                        'summary' => "¿Puede tu familia acertar las cuatro preguntas bíblicas? Participa en un quiz tranquilo y acogedor sobre Mateo 1 y Lucas 1.\nReferencias bíblicas: Mateo 1:24 y Lucas 1:21, 1:36–37, 1:58.",
                        'bible_reference' => 'Mateo 1:24 y Lucas 1:21, 1:36–37, 1:58',
                        'age_range' => $esAge,
                    ],
                ],
            ],

            // --- Shorts (34) ---
            [
                'slug' => 'meet-mary-of-nazareth-who-said-yes-bible-for-kids-shorts',
                'youtube_id' => 'ia3Z25kYMUY',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Conheça Maria de Nazaré, que disse sim | Bíblia para Crianças #shorts',
                        'summary' => 'O anjo acalmou Maria e disse que Deus estava muito feliz com ela. Maria confiou e disse sim ao plano de Deus com alegria. Lucas 1:30, 1:38, 1:47.',
                        'bible_reference' => 'Lucas 1:30, 1:38, 1:47',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Conoce a María de Nazaret, que dijo sí | Biblia para Niños #shorts',
                        'summary' => 'El ángel consoló a María y le dijo que Dios estaba muy contento con ella. María confió y dijo sí con alegría al plan de Dios. Lucas 1:30, 1:38, 1:47.',
                        'bible_reference' => 'Lucas 1:30, 1:38, 1:47',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'did-you-know-houses-had-flat-roofs-bible-for-kids-shorts',
                'youtube_id' => 'jsiQtplkgSc',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Você sabia? As casas tinham telhado plano | #shorts',
                        'summary' => 'As pessoas colocavam a lamparina no alto para iluminar toda a casa com carinho e luz. Mateus 5:15 e Lucas 1:39–40.',
                        'bible_reference' => 'Mateus 5:15 e Lucas 1:39–40',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Sabías que las casas tenían techos planos? | #shorts',
                        'summary' => 'Las personas ponían la lámpara en alto para llenar toda la casa de luz cálida. Mateo 5:15 y Lucas 1:39–40.',
                        'bible_reference' => 'Mateo 5:15 y Lucas 1:39–40',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-am-i-three-clues-from-luke-1-bible-for-kids-shorts',
                'youtube_id' => 'mLuu9AGssPs',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem sou eu? Três dicas de Lucas 1 | #shorts',
                        'summary' => 'Ele pediu algo para escrever e colocou: "O nome dele é João." Todos ficaram maravilhados! Lucas 1:5–9, 1:11, 1:13, 1:20, 1:63–64.',
                        'bible_reference' => 'Lucas 1:5–9, 1:11, 1:13, 1:20, 1:63–64',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién soy? Tres pistas de Lucas 1 | #shorts',
                        'summary' => 'Pidió algo para escribir y puso: "Su nombre es Juan." ¡Todos quedaron asombrados! Lucas 1:5–9, 1:11, 1:13, 1:20, 1:63–64.',
                        'bible_reference' => 'Lucas 1:5–9, 1:11, 1:13, 1:20, 1:63–64',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'the-angel-gabriel-gods-messenger-bible-for-kids-shorts',
                'youtube_id' => 'W9TD9moIWNw',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'O anjo Gabriel, mensageiro de Deus | #shorts',
                        'summary' => 'Gabriel veio trazer uma notícia cheia de alegria da parte de Deus. Lucas 1:19 e 1:26–31.',
                        'bible_reference' => 'Lucas 1:19 e 1:26–31',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'El ángel Gabriel, mensajero de Dios | #shorts',
                        'summary' => 'Gabriel fue enviado por Dios para traer una noticia llena de alegría. Lucas 1:19 y 1:26–31.',
                        'bible_reference' => 'Lucas 1:19 y 1:26–31',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'joseph-the-carpenter-and-his-tools-bible-for-kids-shorts',
                'youtube_id' => '3kpC3P9Xp9c',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'José, o carpinteiro, e suas ferramentas | #shorts',
                        'summary' => 'As pessoas conheciam Jesus como o filho do carpinteiro. Mateus 13:55 e Marcos 6:3.',
                        'bible_reference' => 'Mateus 13:55 e Marcos 6:3',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'José el carpintero y sus herramientas | #shorts',
                        'summary' => 'La gente llamaba a Jesús el hijo del carpintero. Mateo 13:55 y Marcos 6:3.',
                        'bible_reference' => 'Mateo 13:55 y Marcos 6:3',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-am-i-three-clues-from-luke-bible-for-kids-shorts',
                'youtube_id' => 'jBE_JPV09jc',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem sou eu? Três dicas de Lucas | #shorts',
                        'summary' => 'Consegue adivinhar quem é? Ouça três dicas especiais de Lucas 1:5–7, 1:13 e 1:39–41.',
                        'bible_reference' => 'Lucas 1:5–7, 1:13, 1:39–41',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién soy? Tres pistas de Lucas | #shorts',
                        'summary' => '¿Puedes adivinar quién es? Escucha tres pistas especiales de Lucas 1:5–7, 1:13 y 1:39–41.',
                        'bible_reference' => 'Lucas 1:5–7, 1:13, 1:39–41',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'david-trusted-god-with-five-stones-bible-for-kids-shorts',
                'youtube_id' => 'QANyXYFSmlE',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Davi confiou em Deus com cinco pedrinhas | #shorts',
                        'summary' => 'Davi foi com coragem, confiando totalmente no nome e no cuidado de Deus. 1 Samuel 17:45.',
                        'bible_reference' => '1 Samuel 17:45',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'David confió en Dios con cinco piedras | #shorts',
                        'summary' => 'David avanzó con valentía, confiando en el nombre y el poder de Dios. 1 Samuel 17:45.',
                        'bible_reference' => '1 Samuel 17:45',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'zacchaeus-climbed-a-tree-to-see-jesus-bible-for-kids-shorts',
                'youtube_id' => 'iR84Xz8ALjw',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Zaqueu subiu na árvore para ver Jesus | #shorts',
                        'summary' => 'Jesus chamou Zaqueu pelo nome com carinho e pediu para visitar a casa dele! Lucas 19:5.',
                        'bible_reference' => 'Lucas 19:5',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Zaqueo subió a un árbol para ver a Jesús | #shorts',
                        'summary' => '¡Jesús llamó a Zaqueo por su nombre con cariño y fue a visitar su casa! Lucas 19:5.',
                        'bible_reference' => 'Lucas 19:5',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-did-baby-john-jump-for-joy-bible-for-kids-shorts',
                'youtube_id' => '32T4etaH-z0',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Por que o bebê João saltou de alegria? | #shorts',
                        'summary' => 'Quando Maria cumprimentou Isabel, o bebê saltou de alegria no coração dela! Lucas 1:41.',
                        'bible_reference' => 'Lucas 1:41',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Por qué el bebé Juan saltó de alegría? | #shorts',
                        'summary' => 'Cuando María saludó a Elisabet, ¡el bebé saltó de alegría! Lucas 1:41.',
                        'bible_reference' => 'Lucas 1:41',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-did-god-make-the-first-rainbow-bible-for-kids-shorts',
                'youtube_id' => 'h-vDxXYaPHc',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Por que Deus criou o primeiro arco-íris? | #shorts',
                        'summary' => 'Deus colocou um arco-íris nas nuvens como sinal da Sua promessa fiel de amor. Gênesis 9:13.',
                        'bible_reference' => 'Gênesis 9:13',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Por qué Dios hizo el primer arcoíris? | #shorts',
                        'summary' => 'Dios puso su arcoíris en las nubes como señal de su promesa fiel de amor. Génesis 9:13.',
                        'bible_reference' => 'Génesis 9:13',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'how-did-jesus-calm-the-storm-bible-for-kids-shorts',
                'youtube_id' => 'm8__5GXU6pk',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Como Jesus acalmou a tempestade? | #shorts',
                        'summary' => 'Jesus falou com paz ao vento e às ondas, e todo o mar ficou completamente calmo. Marcos 4:39.',
                        'bible_reference' => 'Marcos 4:39',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Cómo calmó Jesús la tormenta? | #shorts',
                        'summary' => 'Jesús le habló con paz al viento y a las olas, y todo el mar quedó en calma. Marcos 4:39.',
                        'bible_reference' => 'Marcos 4:39',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'how-did-one-boys-lunch-feed-5000-bible-for-kids-shorts',
                'youtube_id' => 'bOX29ziwlEo',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Como o lanche de um menino alimentou 5.000? | #shorts',
                        'summary' => 'Um menino compartilhou cinco pães e dois peixinhos com Jesus, e todos comeram até ficar satisfeitos. João 6:9–12.',
                        'bible_reference' => 'João 6:9–12',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Cómo alimentó a 5.000 la comida de un niño? | #shorts',
                        'summary' => 'Un niño compartió cinco panes y dos peces con Jesús, y todos comieron hasta quedar satisfechos. Juan 6:9–12.',
                        'bible_reference' => 'Juan 6:9–12',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'can-a-tiny-seed-become-a-tree-bible-for-kids-shorts',
                'youtube_id' => '-T0MpAYJq6c',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Uma sementinha pode virar uma árvore? | #shorts',
                        'summary' => 'Jesus ensinou que o reino de Deus é como uma semente pequenina de mostarda que cresce bem grande. Mateus 13:31–32.',
                        'bible_reference' => 'Mateus 13:31–32',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Puede una semillita volverse un árbol? | #shorts',
                        'summary' => 'Jesús enseñó que el reino de Dios es como una pequeña semilla de mostaza que crece hasta ser un gran árbol. Mateo 13:31–32.',
                        'bible_reference' => 'Mateo 13:31–32',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'what-did-the-angel-tell-mary-bible-for-kids-shorts',
                'youtube_id' => 'hgJhrBpOoSQ',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'O que o anjo disse para Maria? | #shorts',
                        'summary' => 'O anjo Gabriel tranquilizou Maria e contou que ela teria um bebê chamado Jesus. Lucas 1:30–31.',
                        'bible_reference' => 'Lucas 1:30–31',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Qué le dijo el ángel a María? | #shorts',
                        'summary' => 'El ángel Gabriel consoló a María y le contó que tendría un bebé llamado Jesús. Lucas 1:30–31.',
                        'bible_reference' => 'Lucas 1:30–31',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'can-you-count-the-stars-bible-for-kids-shorts',
                'youtube_id' => 'qHKJlsyqj0U',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Você consegue contar as estrelas? | #shorts',
                        'summary' => 'Deus levou Abrão para fora e mostrou o céu estrelado para lembrá-lo de Sua promessa. Gênesis 15:5.',
                        'bible_reference' => 'Gênesis 15:5',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Puedes contar las estrellas? | #shorts',
                        'summary' => 'Dios llevó a Abram afuera y le mostró el cielo lleno de estrellas para recordar su promesa. Génesis 15:5.',
                        'bible_reference' => 'Génesis 15:5',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-couldnt-zechariah-talk-bible-for-kids-shorts',
                'youtube_id' => 'L1tWbIMODWA',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Por que Zacarias não conseguia falar? | #shorts',
                        'summary' => 'Zacarias ficou em silêncio até o dia em que seu filho João nasceu e recebeu o nome. Lucas 1:20, 1:63–64.',
                        'bible_reference' => 'Lucas 1:20, 1:63–64',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Por qué Zacarías no podía hablar? | #shorts',
                        'summary' => 'Zacarías guardó silencio hasta el nacimiento de su hijo Juan. Lucas 1:20, 1:63–64.',
                        'bible_reference' => 'Lucas 1:20, 1:63–64',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'what-do-angels-say-first-shorts',
                'youtube_id' => 'prWqKE65pvg',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'O que os anjos dizem primeiro? #shorts',
                        'summary' => 'Na Bíblia, os anjos costumam começar com palavras de paz: "Não tenham medo!" Lucas 1:13, 1:30, 2:10.',
                        'bible_reference' => 'Lucas 1:13, 1:30, 2:10',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Qué dicen primero los ángeles? #shorts',
                        'summary' => 'En la Biblia, los ángeles suelen comenzar con palabras de paz: "¡No tengan miedo!" Lucas 1:13, 1:30, 2:10.',
                        'bible_reference' => 'Lucas 1:13, 1:30, 2:10',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'do-not-be-afraid-zechariah-shorts',
                'youtube_id' => 'vZD22IuvP3U',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Não tenha medo, Zacarias #shorts',
                        'summary' => 'O anjo Gabriel contou a Zacarias que Deus ouviu sua oração com carinho. Lucas 1:13.',
                        'bible_reference' => 'Lucas 1:13',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'No temas, Zacarías #shorts',
                        'summary' => 'El ángel Gabriel le dijo a Zacarías que Dios había escuchado su oración. Lucas 1:13.',
                        'bible_reference' => 'Lucas 1:13',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-brought-the-best-news-shorts',
                'youtube_id' => 'AFbPdQ9_hSg',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem Trouxe a Melhor Notícia? #shorts',
                        'summary' => 'Conheça o anjo do Senhor que trouxe a notícia mais feliz de toda a Bíblia. Mateus 1:20, Lucas 2:10, 2:14.',
                        'bible_reference' => 'Mateus 1:20, Lucas 2:10, 2:14',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién Trajo la Mejor Noticia? #shorts',
                        'summary' => 'Conoce al ángel del Señor que trajo la noticia más feliz de toda la Biblia. Mateo 1:20, Lucas 2:10, 2:14.',
                        'bible_reference' => 'Mateo 1:20, Lucas 2:10, 2:14',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'did-you-know-wax-writing-tablets-bible-for-kids-shorts',
                'youtube_id' => '0CjMb6EKCHY',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Você Sabia? Tábuas de Cera para Escrever | #shorts',
                        'summary' => 'Zacarias pediu uma tabuinha para escrever e mostrou a todos que o nome do bebê seria João! Lucas 1:63.',
                        'bible_reference' => 'Lucas 1:63',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Sabías? Tablillas de Cera para Escribir | #shorts',
                        'summary' => 'Zacarías pidió una tablilla para escribir y mostró a todos que el nombre del bebé sería Juan. Lucas 1:63.',
                        'bible_reference' => 'Lucas 1:63',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'the-shepherds-and-the-angels-bible-for-kids-shorts',
                'youtube_id' => '0BE1uAolSw4',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Os Pastores e os Anjos | #shorts',
                        'summary' => 'O anjo acalmou os pastores e anunciou boas notícias de grande alegria para todo o povo! Lucas 2:10.',
                        'bible_reference' => 'Lucas 2:10',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Los Pastores y los Ángeles | #shorts',
                        'summary' => 'El ángel consoló a los pastores y anunció buenas noticias de gran alegría para todo el pueblo. Lucas 2:10.',
                        'bible_reference' => 'Lucas 2:10',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-shepherds-stayed-out-all-night-bible-for-kids-shorts',
                'youtube_id' => 'RE1-VTHle1Y',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Por que os pastores ficavam acordados à noite | #shorts',
                        'summary' => 'Jesus é o Bom Pastor que conhece cada uma das suas ovelhinhas pelo nome e cuida de todas com amor. João 10:14.',
                        'bible_reference' => 'João 10:14',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Por qué los pastores cuidaban de noche | #shorts',
                        'summary' => 'Jesús es el Buen Pastor que conoce a cada una de sus ovejas y las cuida con amor. Juan 10:14.',
                        'bible_reference' => 'Juan 10:14',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-is-this-bible-hero-guess-3-clues-bible-for-kids-shorts',
                'youtube_id' => 'GTJVpUhVxJs',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem é esse herói da Bíblia? 3 dicas | #shorts',
                        'summary' => 'O anjo contou a José que Maria teria um filho chamado Jesus, que veio salvar o Seu povo com amor. Mateus 1:21.',
                        'bible_reference' => 'Mateus 1:21',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién es este héroe bíblico? 3 pistas | #shorts',
                        'summary' => 'El ángel le dijo a José que María tendría un hijo llamado Jesús, que vino a salvar a su pueblo. Mateo 1:21.',
                        'bible_reference' => 'Mateo 1:21',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'baby-jesus-god-with-us-bible-for-kids-shorts',
                'youtube_id' => 'xvDTfS3o0kM',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Menino Jesus, Deus Conosco | #shorts',
                        'summary' => 'Quem é este bebê dormindo na palha macia? Emanuel significa "Deus conosco!" Mateus 1:23.',
                        'bible_reference' => 'Mateus 1:23',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Niño Jesús, Dios Con Nosotros | #shorts',
                        'summary' => '¿Quién es este bebé durmiendo sobre paja suave? Emanuel significa "Dios con nosotros." Mateo 1:23.',
                        'bible_reference' => 'Mateo 1:23',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'did-you-know-incense-in-gods-temple-bible-for-kids-shorts',
                'youtube_id' => 'K-soTLY--wU',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Você Sabia? O Incenso no Templo de Deus | #shorts',
                        'summary' => 'Um sacerdote foi escolhido para encher o templo com um perfume suave enquanto as orações subiam até Deus. Salmo 141:2.',
                        'bible_reference' => 'Salmo 141:2',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Sabías? El Incienso en el Templo de Dios | #shorts',
                        'summary' => 'Un sacerdote fue elegido para llenar el templo de un aroma suave mientras las oraciones subían a Dios. Salmo 141:2.',
                        'bible_reference' => 'Salmo 141:2',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-am-i-guess-this-bible-hero-bible-for-kids-shorts',
                'youtube_id' => '0fTLOeyZRHc',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem sou eu? Adivinhe esta personagem | #shorts',
                        'summary' => 'Com um coração humilde e confiante, ela respondeu: "Eu sirvo ao Senhor." Lucas 1:38.',
                        'bible_reference' => 'Lucas 1:38',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién soy? Adivina este personaje bíblico | #shorts',
                        'summary' => 'Con un corazón humilde y confiado, ella respondió: "Soy servidora del Señor." Lucas 1:38.',
                        'bible_reference' => 'Lucas 1:38',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'jesus-is-born-no-room-in-bethlehem-bible-for-kids-shorts',
                'youtube_id' => 'JE5UqOy5wA0',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Jesus Nasceu: Sem Lugar em Belém | #shorts',
                        'summary' => 'Maria envolveu o Menino Jesus em paninhos quentinhos e o deitou com carinho em uma manjedoura. Lucas 2:7.',
                        'bible_reference' => 'Lucas 2:7',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Nace Jesús: Sin Lugar en Belén | #shorts',
                        'summary' => 'María envolvió al Niño Jesús en pañales suaves y lo recostó con cariño en un pesebre. Lucas 2:7.',
                        'bible_reference' => 'Lucas 2:7',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'elizabeth-who-waited-and-trusted-god-bible-for-kids-shorts',
                'youtube_id' => '5CGo4J-H2XE',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Isabel, que Esperou e Confiou em Deus | #shorts',
                        'summary' => 'Com muita alegria, Isabel disse que o nome do seu filho devia ser João. Lucas 1:60.',
                        'bible_reference' => 'Lucas 1:60',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Elisabet, que Esperó y Confió en Dios | #shorts',
                        'summary' => 'Con mucha alegría, Elisabet dijo que el nombre de su hijo debía ser Juan. Lucas 1:60.',
                        'bible_reference' => 'Lucas 1:60',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'did-you-know-baby-jesuss-first-bed-bible-for-kids-shorts',
                'youtube_id' => 'cbu5a_R26vU',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Você sabia? A primeira caminha de Jesus | #shorts',
                        'summary' => 'O primeiro berço de Jesus foi uma manjedoura humilde, coberta com paninhos suaves. Lucas 2:7.',
                        'bible_reference' => 'Lucas 2:7',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Sabías? La primera cunita de Jesús | #shorts',
                        'summary' => 'La primera cama de Jesús fue un humilde pesebre, arropado en pañales suaves. Lucas 2:7.',
                        'bible_reference' => 'Lucas 2:7',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-am-i-guess-this-bible-angel-bible-for-kids-shorts',
                'youtube_id' => 'NbojkpCS9mM',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem sou eu? Adivinhe este anjo | #shorts',
                        'summary' => 'O anjo Gabriel trouxe paz e boas notícias para Maria: "Não tenha medo!" Lucas 1:30.',
                        'bible_reference' => 'Lucas 1:30',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién soy? Adivina este ángel bíblico | #shorts',
                        'summary' => 'El ángel Gabriel trajo paz y buenas noticias a María: "¡No tengas miedo!" Lucas 1:30.',
                        'bible_reference' => 'Lucas 1:30',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'meet-joseph-who-listened-to-god-bible-for-kids-shorts',
                'youtube_id' => '08dJpzi9HVw',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Conheça José, que ouviu a Deus | #shorts',
                        'summary' => 'No sonho, o anjo disse a José para não ter medo e chamar o bebê de Jesus. Mateus 1:20–21.',
                        'bible_reference' => 'Mateus 1:20–21',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => 'Conoce a José, que escuchó a Dios | #shorts',
                        'summary' => 'En un sueño, el ángel le dijo a José que no tuviera miedo y llamara al bebé Jesús. Mateo 1:20–21.',
                        'bible_reference' => 'Mateo 1:20–21',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'why-did-god-rest-the-seventh-day-bible-for-kids-shorts',
                'youtube_id' => '5gKeeSF1rSI',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Por que Deus descansou no sétimo dia? | #shorts',
                        'summary' => 'Deus abençoou o sétimo dia e o separou como um dia especial de descanso. Gênesis 2:3.',
                        'bible_reference' => 'Gênesis 2:3',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Por qué descansó Dios el séptimo día? | #shorts',
                        'summary' => 'Dios bendijo el séptimo día y lo hizo un día especial de descanso. Génesis 2:3.',
                        'bible_reference' => 'Génesis 2:3',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'did-you-know-fresh-bread-every-day-bible-for-kids-shorts',
                'youtube_id' => 'apcVcDqdL2U',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Você sabia? Pão fresquinho todo dia | #shorts',
                        'summary' => 'Jesus nos ensinou a agradecer e pedir a Deus o pão de cada dia. Mateus 6:11.',
                        'bible_reference' => 'Mateus 6:11',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Sabías? Pan fresquito cada día | #shorts',
                        'summary' => 'Jesús nos enseñó a pedir a Dios el pan de cada día con gratitud. Mateo 6:11.',
                        'bible_reference' => 'Mateo 6:11',
                        'age_range' => $esAge,
                    ],
                ],
            ],
            [
                'slug' => 'who-am-i-guess-this-baby-in-luke-bible-for-kids-shorts',
                'youtube_id' => 'Tg4guAUU2yg',
                'locales' => [
                    'pt-BR' => [
                        'title' => 'Quem sou eu? Adivinhe este bebê de Lucas | #shorts',
                        'summary' => 'Assim que ouviu a voz de Maria, o bebê dentro de Isabel saltou de alegria! Lucas 1:13–14, 1:41, 1:44, 1:59–63, 1:76.',
                        'bible_reference' => 'Lucas 1:13–14, 1:41, 1:44, 1:59–63, 1:76',
                        'age_range' => $ptAge,
                    ],
                    'es' => [
                        'title' => '¿Quién soy? Adivina este bebé de Lucas | #shorts',
                        'summary' => 'En cuanto escuchó la voz de María, ¡el bebé dentro de Elisabet saltó de alegría! Lucas 1:13–14, 1:41, 1:44, 1:59–63, 1:76.',
                        'bible_reference' => 'Lucas 1:13–14, 1:41, 1:44, 1:59–63, 1:76',
                        'age_range' => $esAge,
                    ],
                ],
            ],
        ];
    }
}
