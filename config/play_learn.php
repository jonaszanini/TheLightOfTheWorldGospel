<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Play & Learn Module Gating Flag
    |--------------------------------------------------------------------------
    | Keep false during closed testing until Google Play Billing is ready for
    | Android. When set to true, modules marked 'subscriber' require an active
    | Family Plan membership via Entitlements::canAccessPlayLearnModule().
    */
    'gates_enabled' => filter_var(env('PLAY_LEARN_GATES_ENABLED', false), FILTER_VALIDATE_BOOLEAN),

    'module_gates' => [
        'hidden_objects' => 'free',
        'coloring_studio' => 'free',
        'family_quiz' => 'free',
        'sticker_book' => 'free',
    ],

    'asset_base' => '/assets/play-learn',

    'hidden_objects' => [
        [
            'id' => 'ho_01_bethlehem_stable',
            'title' => 'Bethlehem Stable',
            'scene' => '/assets/play-learn/hidden-objects/ho_01_bethlehem_stable_scene.webp',
            'icon' => '/assets/play-learn/hidden-objects/ho_01_bethlehem_stable_icon.webp',
            'objects' => ['star', 'staff', 'lamb', 'lantern', 'dove'],
        ],
        [
            'id' => 'ho_02_garden_of_eden',
            'title' => 'Garden of Eden',
            'scene' => '/assets/play-learn/hidden-objects/ho_02_garden_of_eden_scene.webp',
            'icon' => '/assets/play-learn/hidden-objects/ho_02_garden_of_eden_icon.webp',
            'objects' => ['butterfly', 'rabbit', 'lily', 'bird', 'turtle'],
        ],
        [
            'id' => 'ho_03_carpenter_workshop',
            'title' => "Joseph's Carpenter Workshop",
            'scene' => '/assets/play-learn/hidden-objects/ho_03_carpenter_workshop_scene.webp',
            'icon' => '/assets/play-learn/hidden-objects/ho_03_carpenter_workshop_icon.webp',
            'objects' => ['wooden_mallet', 'clay_jug', 'grape_basket', 'bread_loaf', 'coiled_rope'],
        ],
        [
            'id' => 'ho_04_shepherds_hillside',
            'title' => 'Shepherds on the Hillside',
            'scene' => '/assets/play-learn/hidden-objects/ho_04_shepherds_hillside_scene.webp',
            'icon' => '/assets/play-learn/hidden-objects/ho_04_shepherds_hillside_icon.webp',
            'objects' => ['wooden_flute', 'wool_blanket', 'clay_bowl', 'leather_pouch', 'fig_basket'],
        ],
        [
            'id' => 'ho_05_wise_men_journey',
            'title' => 'Journey of the Wise Men',
            'scene' => '/assets/play-learn/hidden-objects/ho_05_wise_men_journey_scene.webp',
            'icon' => '/assets/play-learn/hidden-objects/ho_05_wise_men_journey_icon.webp',
            'objects' => ['dates_bowl', 'water_skin', 'pomegranate', 'woven_mat', 'turtle'],
        ],
        [
            'id' => 'ho_06_temple_courts',
            'title' => 'The Holy Family at the Temple',
            'scene' => '/assets/play-learn/hidden-objects/ho_06_temple_courts_scene.webp',
            'icon' => '/assets/play-learn/hidden-objects/ho_06_temple_courts_icon.webp',
            'objects' => ['lily', 'closed_scroll', 'sandal', 'clay_cup', 'linen_bundle'],
        ],
    ],

    'coloring_studio' => [
        [
            'id' => 'cs_01_holy_family_manger',
            'title' => 'Holy Family at the Manger',
            'sheet' => '/assets/play-learn/coloring-studio/cs_01_holy_family_manger_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_01_holy_family_manger_icon.webp',
        ],
        [
            'id' => 'cs_02_shepherds_and_star',
            'title' => 'Shepherds and the Star',
            'sheet' => '/assets/play-learn/coloring-studio/cs_02_shepherds_and_star_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_02_shepherds_and_star_icon.webp',
        ],
        [
            'id' => 'cs_03_mary_hillside_path',
            'title' => 'Mary on the Hillside Path',
            'sheet' => '/assets/play-learn/coloring-studio/cs_03_mary_hillside_path_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_03_mary_hillside_path_icon.webp',
        ],
        [
            'id' => 'cs_04_shepherd_and_lamb',
            'title' => 'Shepherd and Lamb',
            'sheet' => '/assets/play-learn/coloring-studio/cs_04_shepherd_and_lamb_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_04_shepherd_and_lamb_icon.webp',
        ],
        [
            'id' => 'cs_05_wise_men_and_camels',
            'title' => 'Wise Men and Camels',
            'sheet' => '/assets/play-learn/coloring-studio/cs_05_wise_men_and_camels_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_05_wise_men_and_camels_icon.webp',
        ],
        [
            'id' => 'cs_06_adam_naming_animals',
            'title' => 'Adam Naming the Animals',
            'sheet' => '/assets/play-learn/coloring-studio/cs_06_adam_naming_animals_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_06_adam_naming_animals_icon.webp',
        ],
        [
            'id' => 'cs_07_angel_gabriel_visits_mary',
            'title' => 'Angel Gabriel Visits Mary',
            'sheet' => '/assets/play-learn/coloring-studio/cs_07_angel_gabriel_visits_mary_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_07_angel_gabriel_visits_mary_sheet.png',
        ],
        [
            'id' => 'cs_08_mary_visits_elizabeth',
            'title' => 'Mary Visits Elizabeth',
            'sheet' => '/assets/play-learn/coloring-studio/cs_08_mary_visits_elizabeth_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_08_mary_visits_elizabeth_sheet.png',
        ],
        [
            'id' => 'cs_09_eve_in_the_garden',
            'title' => 'Eve in the Garden',
            'sheet' => '/assets/play-learn/coloring-studio/cs_09_eve_in_the_garden_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_09_eve_in_the_garden_sheet.png',
        ],
        [
            'id' => 'cs_10_joseph_workshop_young_jesus',
            'title' => "Joseph's Workshop and Young Jesus",
            'sheet' => '/assets/play-learn/coloring-studio/cs_10_joseph_workshop_young_jesus_sheet.png',
            'icon' => '/assets/play-learn/coloring-studio/cs_10_joseph_workshop_young_jesus_sheet.png',
        ],
    ],

    'family_quiz' => [
        [
            'id' => 'qz_01_birth_of_jesus',
            'title' => 'Birth of Jesus',
            'card' => '/assets/play-learn/family-quiz/qz_01_birth_of_jesus_card.webp',
            'icon' => '/assets/play-learn/family-quiz/qz_01_birth_of_jesus_icon.webp',
            'questions' => 5,
        ],
        [
            'id' => 'qz_02_creation_and_adam',
            'title' => 'Creation and Adam',
            'card' => '/assets/play-learn/family-quiz/qz_02_creation_and_adam_card.webp',
            'icon' => '/assets/play-learn/family-quiz/qz_02_creation_and_adam_icon.webp',
            'questions' => 5,
        ],
        [
            'id' => 'qz_03_ancient_scroll',
            'title' => 'The Ancient Scrolls',
            'card' => '/assets/play-learn/family-quiz/qz_03_ancient_scroll_card.webp',
            'icon' => '/assets/play-learn/family-quiz/qz_03_ancient_scroll_icon.webp',
            'questions' => 5,
        ],
        [
            'id' => 'qz_04_shepherds_and_angels',
            'title' => 'The Shepherds and the Angels',
            'card' => '/assets/play-learn/family-quiz/qz_04_shepherds_and_angels_card.webp',
            'icon' => '/assets/play-learn/family-quiz/qz_04_shepherds_and_angels_icon.webp',
            'questions' => 5,
        ],
        [
            'id' => 'qz_05_wise_men',
            'title' => 'The Wise Men',
            'card' => '/assets/play-learn/family-quiz/qz_05_wise_men_card.webp',
            'icon' => '/assets/play-learn/family-quiz/qz_05_wise_men_icon.webp',
            'questions' => 5,
        ],
        [
            'id' => 'qz_06_mary_visits_elizabeth',
            'title' => 'Mary Visits Elizabeth',
            'card' => '/assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_card.webp',
            'icon' => '/assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_icon.webp',
            'questions' => 5,
        ],
    ],

    'stickers' => [
        ['id' => 'st_01_baby_jesus_in_manger', 'title' => 'Baby Jesus in the Manger', 'sticker' => '/assets/play-learn/stickers/st_01_baby_jesus_in_manger_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_01_baby_jesus_in_manger_icon.webp'],
        ['id' => 'st_02_lamb_and_butterfly', 'title' => 'Lamb and Butterfly', 'sticker' => '/assets/play-learn/stickers/st_02_lamb_and_butterfly_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_02_lamb_and_butterfly_icon.webp'],
        ['id' => 'st_03_shining_star', 'title' => 'Shining Star', 'sticker' => '/assets/play-learn/stickers/st_03_shining_star_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_03_shining_star_icon.webp'],
        ['id' => 'st_04_sunrise_over_valley', 'title' => 'Sunrise over the Valley', 'sticker' => '/assets/play-learn/stickers/st_04_sunrise_over_valley_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_04_sunrise_over_valley_icon.webp'],
        ['id' => 'st_05_smiling_lamb', 'title' => 'Smiling Lamb', 'sticker' => '/assets/play-learn/stickers/st_05_smiling_lamb_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_05_smiling_lamb_icon.webp'],
        ['id' => 'st_06_ancient_scroll', 'title' => 'Ancient Scroll', 'sticker' => '/assets/play-learn/stickers/st_06_ancient_scroll_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_06_ancient_scroll_icon.webp'],
        ['id' => 'st_07_shepherd_staff', 'title' => 'Shepherd Staff', 'sticker' => '/assets/play-learn/stickers/st_07_shepherd_staff_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_07_shepherd_staff_icon.webp'],
        ['id' => 'st_08_gift_chest', 'title' => 'Gift Chest', 'sticker' => '/assets/play-learn/stickers/st_08_gift_chest_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_08_gift_chest_icon.webp'],
        ['id' => 'st_09_camel', 'title' => 'Camel', 'sticker' => '/assets/play-learn/stickers/st_09_camel_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_09_camel_icon.webp'],
        ['id' => 'st_10_dove', 'title' => 'Dove', 'sticker' => '/assets/play-learn/stickers/st_10_dove_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_10_dove_icon.webp'],
        ['id' => 'st_11_olive_branch', 'title' => 'Olive Branch', 'sticker' => '/assets/play-learn/stickers/st_11_olive_branch_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_11_olive_branch_icon.webp'],
        ['id' => 'st_12_little_donkey', 'title' => 'Little Donkey', 'sticker' => '/assets/play-learn/stickers/st_12_little_donkey_sticker.webp', 'icon' => '/assets/play-learn/stickers/st_12_little_donkey_icon.webp'],
    ],
];
