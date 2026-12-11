<?php

return [
    // The only account allowed into /admin.
    'admin_email' => env('ADMIN_EMAIL', 'kunambiwaziri1@gmail.com'),

    // One-time password (12+ characters) for the first sign-in, or to recover a
    // lost one. Remove it from .env once a password is set in Admin > Account.
    'setup_password' => env('CMS_PASSWORD'),

    // Saved content, uploads and version history. Must be writable by PHP.
    'path' => env('CMS_PATH', storage_path('app/cms')),

    'max_versions' => 50,
];
