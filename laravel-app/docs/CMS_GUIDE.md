# Editing your website

Go to `https://wazirikunambi.me/admin` and sign in.

1. Pick a section on the left.
2. Edit it. On a wide screen the preview shows your changes before anyone else sees them.
3. Press **Publish**. Your site updates immediately.

| To… | Go to |
| --- | --- |
| Change email, phone, WhatsApp or social links | Profile & contacts |
| Add, edit, reorder or remove a project | Projects |
| Hide or show a part of the home page | Home sections |
| Add a skill | Skills |
| Change your biography or photos | About |
| Add a job, or a resume PDF | Resume |
| Change how you appear on Google and WhatsApp | Google & sharing |
| Read contact form messages | Messages |
| Undo a change | History |
| Save a copy of all your text | Dashboard > Download backup |

The backup holds text only. To keep uploaded images too, copy `app/storage/app/cms` in cPanel.

## First sign-in on the server

1. In cPanel File Manager, open `app/.env` and add a line with your own password of 12 or more characters:
   `CMS_PASSWORD=your-own-long-password`
2. Sign in at `/admin` with your email and that password.
3. Open **Account**, choose a new password, then delete the `CMS_PASSWORD` line.

Lost your password? Repeat these steps.

## For developers

- Fields: `app/Support/ContentSchema.php`. Defaults: `resources/content/defaults.json`. Pages read both through `useContent()`.
- Saved content, uploads and history live in `storage/app/cms` and are not in git. Never overwrite that folder when deploying.
- After each publish the admin's browser re-renders the public pages to HTML for crawlers (`resources/js/cms/snapshot.tsx`), because the host has no Node.
