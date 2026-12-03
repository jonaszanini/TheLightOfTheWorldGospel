<?php

namespace Database\Factories;

use App\Models\Episode;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Episode>
 */
class EpisodeFactory extends Factory
{
    protected $model = Episode::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->sentence(4);

        return [
            'slug' => Str::slug($title).'-'.fake()->unique()->lexify('????'),
            'title' => $title,
            'summary' => fake()->paragraph(),
            'video_type' => 'episode',
            'age_range' => 'Ages 3 to 8',
            'source' => 'admin',
            'status' => 'draft',
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);
    }

    public function short(): static
    {
        return $this->state(fn (array $attributes) => [
            'video_type' => 'short',
        ]);
    }
}
