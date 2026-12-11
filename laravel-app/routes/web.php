<?php

use App\Http\Controllers\ContactController;
use App\Http\Controllers\SitemapController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('home');
})->name('home');

Route::get('/about', function () {
    return Inertia::render('about');
})->name('about');

Route::get('/projects', function () {
    return Inertia::render('projects');
})->name('projects');

Route::get('/resume', function () {
    return Inertia::render('resume');
})->name('resume');

Route::get('/contact', function () {
    return Inertia::render('contact');
})->name('contact');

Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');

Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

// Alternate names for existing pages; redirected so they never compete as duplicates.
Route::permanentRedirect('/portfolio', '/projects');
Route::permanentRedirect('/experience', '/resume#experience');
Route::permanentRedirect('/skills', '/resume#skills');

require __DIR__.'/admin.php';
