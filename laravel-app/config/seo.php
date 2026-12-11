<?php

/*
 * Single source of truth for the site's search identity. Everything here is
 * published (meta tags, JSON-LD, sitemap), so only add facts that are true,
 * approved for publication, and also visible on the site.
 */

$img = '/assets/img/waziri/';

return [
    // The one canonical origin: https, no www, no trailing slash. Deliberately
    // not APP_URL, so local and mirror copies still point search engines here.
    'url' => 'https://wazirikunambi.me',
    'site_name' => 'Waziri Kunambi',

    // Optional alternative to DNS verification in Search Console (HTML tag method).
    'google_site_verification' => env('GOOGLE_SITE_VERIFICATION'),

    'share_image' => [
        'path' => $img.'waziri-kunambi-social-card.jpg',
        'width' => 1200,
        'height' => 630,
        'alt' => 'Waziri Kunambi, Software Engineer and AI Engineer in Dar es Salaam, Tanzania',
    ],

    'person' => [
        'name' => 'Waziri Kunambi',
        'given_name' => 'Waziri',
        'family_name' => 'Kunambi',
        'description' => 'Waziri Kunambi is a Software Engineer and AI Engineer based in Dar es Salaam, Tanzania, and the Founder & CTO of KiooTech.',
        'job_titles' => ['Software Engineer', 'AI Engineer', 'Front-End Engineer', 'Founder & CTO'],
        'email' => 'kunambiwaziri1@gmail.com',
        'telephone' => '+255714085736',
        'locality' => 'Dar es Salaam',
        'country' => 'TZ',
        // Google recommends 1:1, 4:3 and 16:9 versions.
        'images' => [
            $img.'waziri-kunambi-profile.jpg',
            $img.'waziri-kunambi-software-engineer.jpg',
            $img.'waziri-kunambi-ai-engineer-dar-es-salaam.jpg',
        ],
        'knows_about' => [
            'Software Engineering', 'Front-End Development', 'Artificial Intelligence Integration',
            'JavaScript', 'React', 'Next.js', 'Laravel', 'PHP', 'Java', 'Spring Boot', 'Flutter', 'Mobile App Development', 'MySQL', 'API Integration', 'UI/UX Implementation',
        ],
        'languages' => ['English', 'Swahili'],
        // Personal profiles only. KiooTech's company page belongs to the organization below.
        'same_as' => [
            'https://www.linkedin.com/in/waziri-kunambi',
            'https://github.com/Wisdom-Kunambi',
            'https://www.instagram.com/coding_wisdom/',
            'https://twitter.com/KunambiWaziri',
        ],
    ],

    'organization' => [
        'name' => 'KiooTech',
        'url' => 'https://kiootech.africa/',
        'founding_date' => '2026-03-01',
        'slogan' => 'Reflecting Challenges. Engineering Solutions.',
        'same_as' => ['https://www.linkedin.com/company/kiootech/'],
    ],

    // Keyed by route name. Update `lastmod` when a page's content really changes.
    'pages' => [
        'home' => [
            'path' => '/',
            'label' => 'Home',
            'title' => 'Waziri Kunambi | Software Engineer & AI Engineer in Tanzania',
            'description' => 'Waziri Kunambi is a Software Engineer and AI Engineer in Dar es Salaam, Tanzania, building modern web applications and AI-powered products. Founder of KiooTech.',
            'schema' => 'WebPage',
            'lastmod' => '2026-12-11',
            'images' => ['waziri-kunambi-profile.jpg', 'waziri-kunambi-portrait.jpg'],
        ],
        'about' => [
            'path' => '/about',
            'label' => 'About',
            'title' => 'About Waziri Kunambi | Software Engineer, KiooTech Founder',
            'description' => 'Who is Waziri Kunambi? Biography, photos, skills and career of the Dar es Salaam software engineer, AI engineer, and Founder & CTO of KiooTech.',
            'schema' => 'ProfilePage',
            'lastmod' => '2026-12-11',
            'images' => [
                'waziri-kunambi-profile.jpg', 'waziri-kunambi-ai-engineer-dar-es-salaam.jpg',
                'waziri-kunambi-tech-event.jpg', 'waziri-kunambi-cyber-premier-league.jpg',
            ],
        ],
        'projects' => [
            'path' => '/projects',
            'label' => 'Projects',
            'title' => 'Projects by Waziri Kunambi | Software Portfolio',
            'description' => 'Portfolio of Waziri Kunambi: web platforms and apps including SmartDarasa, Smart Africa Group, NineColors and Hill Group, built with React, Next.js and Laravel.',
            'schema' => 'CollectionPage',
            'lastmod' => '2026-12-11',
            'images' => [],
        ],
        'resume' => [
            'path' => '/resume',
            'label' => 'Resume',
            'title' => 'Waziri Kunambi Resume | Experience & Technical Skills',
            'description' => 'Resume of Waziri Kunambi: software engineering experience at KiooTech, LogAI and SmartNology, plus technical skills and certifications.',
            'schema' => 'WebPage',
            'lastmod' => '2026-12-11',
            'images' => [],
        ],
        'contact' => [
            'path' => '/contact',
            'label' => 'Contact',
            'title' => 'Contact Waziri Kunambi | Software Engineer, Dar es Salaam',
            'description' => 'Contact Waziri Kunambi by email, phone or message about web application development, front-end engineering and AI integration projects.',
            'schema' => 'ContactPage',
            'lastmod' => '2026-12-11',
            'images' => [],
        ],
    ],
];
