<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\Content;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Uploads are stored outside the web root and served by show(), because on the
 * live host public_html and Laravel's public folder are different places.
 */
class MediaController extends Controller
{
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'application/pdf' => 'pdf'];

    public function show(string $name): BinaryFileResponse
    {
        $path = Content::path("media/$name");
        $type = array_search(pathinfo($name, PATHINFO_EXTENSION), self::TYPES, true);
        abort_unless($type && is_file($path), 404);

        return response()->file($path, [
            'Content-Type' => $type,
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function page(): Response
    {
        return Inertia::render('admin/media', ['files' => $this->files()]);
    }

    public function index(): JsonResponse
    {
        return response()->json(['files' => $this->files()]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate(
            ['file' => ['required', 'file', 'max:8192', 'mimetypes:'.implode(',', array_keys(self::TYPES))]],
            ['file.max' => 'That file is larger than 8 MB.', 'file.mimetypes' => 'Upload a JPG, PNG, WebP or PDF file.', 'file.uploaded' => 'The server refused that file. It may be too large.'],
        );

        // Name and extension come from the detected type, never from the uploaded name alone.
        $file = $request->file('file');
        $base = Str::limit(Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)), 60, '') ?: 'file';
        $name = $base.'-'.Str::lower(Str::random(6)).'.'.self::TYPES[$file->getMimeType()];

        File::ensureDirectoryExists(Content::path('media'));
        $file->move(Content::path('media'), $name);

        return response()->json(['url' => "/media/$name", 'files' => $this->files()]);
    }

    public function destroy(string $name): JsonResponse
    {
        $path = Content::path("media/$name");
        abort_unless(is_file($path), 404);

        if (str_contains(json_encode(Content::all(), JSON_UNESCAPED_SLASHES), "/media/$name")) {
            return response()->json(['message' => 'This file is used on your site. Replace it there first.'], 422);
        }
        File::delete($path);

        return response()->json(['files' => $this->files()]);
    }

    private function files(): array
    {
        $files = File::isDirectory(Content::path('media')) ? File::files(Content::path('media')) : [];

        return collect($files)
            ->filter(fn ($f) => in_array($f->getExtension(), self::TYPES, true))
            ->sortByDesc(fn ($f) => $f->getMTime())
            ->map(fn ($f) => ['url' => '/media/'.$f->getFilename(), 'name' => $f->getFilename(), 'size' => $f->getSize()])
            ->values()
            ->all();
    }
}
