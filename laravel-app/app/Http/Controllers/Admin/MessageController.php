<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/messages', [
            'messages' => Contact::latest('id')->limit(200)->get(['id', 'name', 'email', 'message', 'is_read', 'created_at']),
        ]);
    }

    public function toggle(Contact $message): RedirectResponse
    {
        $message->update(['is_read' => ! $message->is_read]);

        return back();
    }

    public function destroy(Contact $message): RedirectResponse
    {
        $message->delete();

        return back();
    }
}
