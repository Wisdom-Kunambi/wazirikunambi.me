<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\MessageController;
use App\Http\Middleware\AdminHeaders;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

// Only GET and POST: some shared hosts block PUT and DELETE.
Route::prefix('admin')->middleware(AdminHeaders::class)->group(function () {
    Route::get('login', [AuthController::class, 'create'])->name('admin.login');
    Route::post('login', [AuthController::class, 'store']);

    Route::middleware(EnsureAdmin::class)->group(function () {
        Route::get('/', [ContentController::class, 'dashboard'])->name('admin.dashboard');
        Route::get('edit/{section}', [ContentController::class, 'edit'])->name('admin.edit');
        Route::post('edit/{section}', [ContentController::class, 'update']);

        Route::get('history', [ContentController::class, 'history'])->name('admin.history');
        Route::post('history/{id}/restore', [ContentController::class, 'restore'])->where('id', '\d+-[a-z]+');
        Route::get('backup', [ContentController::class, 'backup'])->name('admin.backup');
        Route::get('snapshot', [ContentController::class, 'snapshotSource']);
        Route::post('snapshot', [ContentController::class, 'storeSnapshot']);

        Route::get('media', [MediaController::class, 'page'])->name('admin.media');
        Route::get('media/files', [MediaController::class, 'index']);
        Route::post('media', [MediaController::class, 'store']);
        Route::post('media/{name}/delete', [MediaController::class, 'destroy'])->where('name', '[a-z0-9-]+\.(jpg|png|webp|pdf)');

        Route::get('messages', [MessageController::class, 'index'])->name('admin.messages');
        Route::post('messages/{message}/toggle', [MessageController::class, 'toggle']);
        Route::post('messages/{message}/delete', [MessageController::class, 'destroy']);

        Route::get('account', [AuthController::class, 'account'])->name('admin.account');
        Route::post('account/password', [AuthController::class, 'updatePassword']);
        Route::post('logout', [AuthController::class, 'destroy'])->name('admin.logout');
    });
});
