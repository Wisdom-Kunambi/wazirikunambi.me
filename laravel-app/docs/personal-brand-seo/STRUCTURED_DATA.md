# Structured data

Every page carries one JSON-LD graph, built by `App\Support\Seo::graph()` from `config/seo.php`.

| Node | Stable @id | Purpose |
| --- | --- | --- |
| Person | `https://wazirikunambi.me/#person` | Waziri Kunambi: photos, roles, contact, profiles |
| Organization | `https://kiootech.wazirikunambi.me/#organization` | KiooTech, founded by the Person |
| WebSite | `https://wazirikunambi.me/#website` | Site name |
| WebPage / ProfilePage / CollectionPage / ContactPage | page URL + `#webpage` | `/about` is the ProfilePage |
| BreadcrumbList | none | Inner pages |

Rules: state only facts visible on the site; never add reviews or ratings; KiooTech's LinkedIn belongs to the Organization, not the Person.

Validate after deploying: https://search.google.com/test/rich-results (use `/about`) and https://validator.schema.org/
