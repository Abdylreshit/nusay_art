<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class SiteController extends Controller
{
    /**
     * Общие сведения о сайте для рендеринга на стороне Nuxt.
     */
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'name' => config('app.name'),
            'tagline' => config('app.tagline'),
            'generated_at' => now()->toAtomString(),
        ]);
    }
}
