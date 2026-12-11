<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Support\Content;
use App\Support\ContentSchema;
use App\Support\Seo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ContentController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('admin/dashboard', [
            'sections' => collect(ContentSchema::sections())->map(fn ($s, $key) => [
                'label' => $s['label'], 'help' => $s['help'], 'area' => $s['area'], 'updated' => Content::updatedAt($key),
            ]),
            'unread' => rescue(fn () => Contact::where('is_read', false)->count(), 0),
            'writable' => rescue(function () {
                File::ensureDirectoryExists(Content::path());

                return is_writable(Content::path());
            }, false),
        ]);
    }

    public function edit(string $section): Response
    {
        $schema = ContentSchema::sections()[$section] ?? abort(404);

        return Inertia::render('admin/editor', [
            'section' => $section,
            'schema' => $schema,
            'value' => Content::section($section),
        ]);
    }

    public function update(Request $request, string $section): JsonResponse
    {
        abort_unless(isset(ContentSchema::sections()[$section]), 404);

        // Sent as one JSON string so ConvertEmptyStringsToNull and host firewalls leave it alone.
        $input = json_decode((string) $request->input('value'), true);
        abort_unless(is_array($input), 422, 'The content could not be read.');

        [$value, $errors] = ContentSchema::clean($section, $input);
        if ($errors) {
            return response()->json(['message' => 'Some fields need fixing.', 'errors' => $errors], 422);
        }

        Content::save($section, $value);

        return response()->json(['value' => Content::section($section)]);
    }

    public function history(): Response
    {
        $labels = collect(ContentSchema::sections())->map(fn ($s) => $s['label']);

        return Inertia::render('admin/history', [
            'versions' => array_map(fn ($v) => [...$v, 'label' => $labels[$v['section']] ?? $v['section']], Content::history()),
        ]);
    }

    public function restore(string $id): RedirectResponse
    {
        $section = Content::restore($id);

        return redirect("/admin/edit/$section")->with('status', 'restored');
    }

    public function backup(): StreamedResponse
    {
        return response()->streamDownload(
            fn () => print json_encode(Content::all(), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'website-content-'.now()->format('Y-m-d').'.json',
            ['Content-Type' => 'application/json'],
        );
    }

    /** What the admin's browser needs to re-render the public pages (see cms/snapshot.tsx). */
    public function snapshotSource(): JsonResponse
    {
        return response()->json(['version' => Content::version(), 'stale' => Seo::snapshotStale(), 'content' => Content::all()]);
    }

    public function storeSnapshot(Request $request): JsonResponse
    {
        $data = $request->validate([
            'version' => ['required', 'string'],
            'pages' => ['required', 'array:'.implode(',', array_keys(config('seo.pages')))],
            'pages.*' => ['required', 'string', 'max:2000000'],
        ]);
        abort_unless(hash_equals(Content::version(), $data['version']), 409, 'The content changed while publishing.');

        Seo::storeSnapshot($data['version'], array_map(fn ($html) => (string) base64_decode($html, true), $data['pages']));

        return response()->json(['ok' => true]);
    }
}
