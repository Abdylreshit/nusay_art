<?php

namespace Tests\Feature;

use Tests\TestCase;

class SiteApiTest extends TestCase
{
    public function test_it_returns_the_site_payload(): void
    {
        $response = $this->getJson('/api/site');

        $response->assertOk()
            ->assertJsonStructure(['name', 'tagline', 'generated_at']);
    }

    public function test_it_returns_the_configured_name_and_tagline(): void
    {
        config([
            'app.name' => 'Test Gallery',
            'app.tagline' => 'A test tagline',
        ]);

        $this->getJson('/api/site')
            ->assertOk()
            ->assertJson([
                'name' => 'Test Gallery',
                'tagline' => 'A test tagline',
            ]);
    }

    public function test_generated_at_is_a_valid_iso_8601_timestamp(): void
    {
        $generatedAt = $this->getJson('/api/site')->json('generated_at');

        $this->assertIsString($generatedAt);
        $this->assertNotFalse(
            \DateTimeImmutable::createFromFormat(\DateTimeInterface::ATOM, $generatedAt),
            "Expected an ISO 8601 timestamp, got: {$generatedAt}"
        );
    }
}
