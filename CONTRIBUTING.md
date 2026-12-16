# Contributing to Munim AI

Thanks for wanting to help. Bug reports, fixes, translations and new features for Indian businesses are all welcome.

## Report a bug

1. Check the [open issues](https://github.com/lalitaryan1993/munim-ai/issues) first, someone may have reported it already.
2. Open a new issue with the **Bug report** template.
3. Write the steps to reproduce it, what you expected, and what happened. A screenshot helps a lot.

Security problems are different: please do **not** open a public issue. See [SECURITY.md](SECURITY.md).

## Suggest a feature

Open an issue with the **Feature request** template. Say which business problem it solves, for example "a kirana shop needs to see udhaar (credit) per customer".

## Set up the project locally

Follow [Install in 5 minutes](README.md#install-in-5-minutes) in the README. In short:

```bash
git clone https://github.com/<your-username>/munim-ai.git
cd munim-ai
composer install && npm install
cp .env.example .env && php artisan key:generate
php artisan migrate --seed
composer dev
```

## Send a pull request

1. Fork the repo and create a branch from `main`: `git checkout -b fix/invoice-rounding`.
2. Keep one change per pull request. Small pull requests get reviewed faster.
3. Follow the existing code style:
   - PHP: run `./vendor/bin/pint` before you commit.
   - React: function components, Tailwind classes, components from `resources/js/components/ui`.
4. If you add a route, protect it with the right permission (see `database/seeders/RolesAndPermissionsSeeder.php`).
5. If you change the database, add a new migration. Never edit an old one.
6. Make sure `npm run build` passes and `php artisan migrate:fresh --seed` works.
7. Open the pull request and describe what changed and how you tested it.

## Good first contributions

- Hindi and other Indian language translations
- More tests for invoicing, GST and payroll calculations
- Better empty states and mobile layouts
- Documentation fixes

## Code of conduct

Be kind and respectful. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
