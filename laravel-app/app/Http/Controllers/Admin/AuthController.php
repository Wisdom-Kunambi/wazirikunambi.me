<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    /** Published in this repository's history, so it must never open the admin. */
    private const LEAKED_PASSWORDS = ['Waziri@2026!'];

    public function create(Request $request): Response|RedirectResponse
    {
        return $request->user() ? redirect('/admin') : Inertia::render('admin/login');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => ['required', 'email'], 'password' => ['required', 'string']]);

        // Keyed by address, not email, so guessing different emails doesn't reset the limit.
        $key = 'admin-login:'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $minutes = (int) ceil(RateLimiter::availableIn($key) / 60);
            throw ValidationException::withMessages(['email' => "Too many attempts. Try again in $minutes minute(s)."]);
        }
        RateLimiter::hit($key, 15 * 60);

        if (! $this->attempt($data['email'], $data['password'])) {
            throw ValidationException::withMessages(['email' => 'That email and password do not match.']);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();

        return redirect()->intended('/admin');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/admin/login');
    }

    public function account(): Response
    {
        return Inertia::render('admin/account', ['setupPasswordActive' => filled(config('cms.setup_password'))]);
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $usingSetup = $this->isSetupPassword((string) $request->input('current_password'));
        $data = $request->validate([
            'current_password' => $usingSetup ? ['required'] : ['required', 'current_password'],
            'password' => ['required', 'string', 'confirmed', Password::min(12), 'not_in:'.implode(',', self::LEAKED_PASSWORDS)],
        ]);

        $request->user()->update(['password' => $data['password']]);
        $request->session()->regenerate();

        return back()->with('status', 'password_updated');
    }

    private function attempt(string $email, string $password): bool
    {
        $admin = config('cms.admin_email');
        if (! hash_equals(strtolower($admin), strtolower($email)) || in_array($password, self::LEAKED_PASSWORDS, true)) {
            return false;
        }

        if ($this->isSetupPassword($password)) {
            $user = User::firstOrNew(['email' => $admin]);
            $user->name = $user->name ?: 'Waziri Kunambi';
            $user->password = $password;
            $user->save();
            Auth::login($user, remember: true);

            return true;
        }

        return Auth::attempt(['email' => $admin, 'password' => $password], remember: true);
    }

    private function isSetupPassword(string $password): bool
    {
        $setup = (string) config('cms.setup_password');

        return strlen($setup) >= 12 && ! in_array($setup, self::LEAKED_PASSWORDS, true) && hash_equals($setup, $password);
    }
}
