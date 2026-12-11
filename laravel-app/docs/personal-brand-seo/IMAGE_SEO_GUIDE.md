# Image guide

Photos live in `public/assets/img/waziri/`, each as a `.jpg` plus `.webp` sizes. Use them through `<Photo>` or `<FramedPhoto>` in `resources/js/components/site/photo.tsx`, which sets alt text, dimensions, responsive sizes and lazy loading.

| File | Shape | Used for |
| --- | --- | --- |
| waziri-kunambi-profile | 1:1 | Headshot, home and about |
| waziri-kunambi-software-engineer | 4:3 | Structured data |
| waziri-kunambi-ai-engineer-dar-es-salaam | 16:9 | Structured data, about gallery |
| waziri-kunambi-tech-event, waziri-kunambi-cyber-premier-league | 1:1, 4:5 | About gallery |
| waziri-kunambi-portrait | landscape | Home hero |
| waziri-kunambi-social-card | 1200×630 | Link previews |

Adding a photo: name it `waziri-kunambi-<subject>`, export under about 200 kB, describe what it actually shows in the alt text, and list it in `photo.tsx` and `config/seo.php`. Never upload phone originals; they are several megabytes each.
