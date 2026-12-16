<div align="center">

<a href="https://munim.lalitaryan.com"><img src="docs/images/munim-ai-banner.png" alt="Munim AI: open-source finance and HR ERP for Indian businesses" width="100%"></a>

# Munim AI

**Open-source finance & HR ERP for small and medium Indian businesses.**<br>
Accounting, GST/TDS invoicing, payroll, HRIS, banking and an AI finance assistant in one Laravel + React app.

[![Live demo](https://img.shields.io/badge/Live_demo-munim.lalitaryan.com-16a34a?style=for-the-badge)](https://munim.lalitaryan.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e?style=for-the-badge)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/lalitaryan1993/munim-ai?style=for-the-badge&color=f59e0b)](https://github.com/lalitaryan1993/munim-ai/stargazers)
[![CI](https://img.shields.io/github/actions/workflow/status/lalitaryan1993/munim-ai/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/lalitaryan1993/munim-ai/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/lalitaryan1993/munim-ai?style=for-the-badge&color=2563eb)](https://github.com/lalitaryan1993/munim-ai/releases)

[![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)](https://laravel.com)
[![PHP](https://img.shields.io/badge/PHP-8.3+-777BB4?logo=php&logoColor=white)](https://php.net)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Inertia.js](https://img.shields.io/badge/Inertia.js-2-9553E9)](https://inertiajs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com)

[**Try the live demo**](https://munim.lalitaryan.com) · [Features](#features) · [Screenshots](#screenshots) · [Install](#install-in-5-minutes) · [Deploy](#deploy-on-shared-hosting) · [Author](#author)

</div>

---

## What is Munim AI?

A *munim* is the person who kept the accounts book (the *khata*) for an Indian shop or business. **Munim AI** does that job in software: it keeps your books, raises GST invoices, runs payroll and keeps staff records, for one company or several, on your own server.

Many small businesses in India run accounts in one tool, GST invoices in another, payroll in a spreadsheet and leave requests on WhatsApp. Big ERP suites cost a lot and take months to set up. Munim AI is a free, self-hosted alternative you can install in minutes and change as you like (MIT licence).

**Good for:** small and medium businesses, CA and accounting firms, startups, and Laravel developers who want a real ERP codebase to learn from or build on.

## Try it now

Open **[munim.lalitaryan.com](https://munim.lalitaryan.com)** and sign in with any demo account:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `super@aifms.com` | `Admin@123` |
| Company Owner | `owner@aifms.com` | `Admin@123` |
| Finance Manager | `finance@aifms.com` | `Admin@123` |
| Accountant | `accountant@aifms.com` | `Admin@123` |
| Auditor | `auditor@aifms.com` | `Admin@123` |
| HR Manager | `hr@aifms.com` | `Admin@123` |
| Employee | `employee@aifms.com` | `Admin@123` |

> **About the public demo:** the data resets every night, account and system settings are read-only, and the AI assistant is switched off (each answer costs API credits). Install it yourself with your own API key to use the AI features.

<div align="center">
  <img src="docs/images/dashboard.webp" alt="Munim AI dashboard with revenue, expenses, net profit and outstanding invoices" width="100%">
</div>

## Features

| Module | What you can do |
|--------|-----------------|
| 📒 **Accounting** | Double-entry journals, chart of accounts, general ledger, trial balance, reconciliation |
| 🧾 **Invoicing** | Sales, purchase, proforma and recurring invoices, credit notes, GST/TDS, PDF, payments and balances |
| 🏛️ **Tax** | GST and TDS settings and tax reports |
| 💸 **Expenses** | Claims, expense policies, submit → approve → reject workflow |
| 🏦 **Banking** | Multiple bank accounts, transactions, reconciliation, fund transfers |
| 👥 **Payroll** | Salary structures, payroll runs, payslip PDFs, payroll reports |
| 🏢 **HRIS** | Employee dossier with documents, education, experience, assets, leave, tasks and notes |
| 📅 **Attendance & leave** | Monthly attendance grid, bulk marking, leave types, allocations, apply/approve, balances |
| 🎯 **Performance & recruitment** | Goals, job openings |
| 🖥️ **Assets** | Fixed asset register, depreciation, maintenance |
| 📦 **Vendors & purchase orders** | Vendors, purchase orders, vendor payments |
| 🤝 **Customers** | Customer records and outstanding balances |
| 📊 **Budgets** | Budgets, variance and forecast |
| 📈 **Reports** | Profit & loss, balance sheet, cash flow, Excel export |
| 🤖 **AI assistant** | Ask about your own numbers in plain language, financial analysis and forecasting (OpenAI, optional) |
| ⚙️ **Admin** | Multi-company, branches, 13 roles and 53 permissions, approvals, audit log, backups, notifications |

**Also included:** light and dark theme, two-factor login, a guided web installer, and a REST API under `/api` protected by Laravel Sanctum.

## Screenshots

| | |
|---|---|
| <img src="docs/images/invoices-sales.webp" alt="Sales invoices with GST, balances and overdue status"><br>**Sales invoices** with GST, balances and overdue tracking | <img src="docs/images/payroll.webp" alt="HR and payroll dashboard"><br>**HR & payroll dashboard**: attendance, headcount, payroll runs |
| <img src="docs/images/payroll-employees.webp" alt="Employee list with departments and profile completeness"><br>**Employees** with department, salary and profile completeness | <img src="docs/images/payroll-attendance.webp" alt="Monthly attendance register"><br>**Attendance register** for the whole month |
| <img src="docs/images/banking.webp" alt="Bank accounts and balances"><br>**Banking**: accounts, balances, transactions | <img src="docs/images/reports-pnl.webp" alt="Profit and loss statement"><br>**Profit & loss** for any date range |
| <img src="docs/images/expenses.webp" alt="Expense claims with approval status"><br>**Expenses** with approval status | <img src="docs/images/assets.webp" alt="Fixed asset register with depreciation"><br>**Fixed assets** with current value |
| <img src="docs/images/settings-permissions.webp" alt="Roles and permissions"><br>**Roles & permissions** per module | <img src="docs/images/ai.webp" alt="AI financial assistant chat"><br>**AI assistant** with quick prompts |
| <img src="docs/images/dashboard-dark.webp" alt="Dashboard in dark mode"><br>**Dark mode** | <img src="docs/images/login.webp" alt="Sign-in page with demo accounts"><br>**Sign in** with demo accounts |

## Install in 5 minutes

**You need:** PHP 8.3+, Composer 2, Node.js 20+, MySQL 8. An OpenAI API key is optional (only for the AI assistant).

```bash
git clone https://github.com/lalitaryan1993/munim-ai.git
cd munim-ai

composer install
npm install

cp .env.example .env
php artisan key:generate
```

Set your database in `.env` (and the optional AI key):

```env
APP_NAME="Munim AI"
DB_CONNECTION=mysql
DB_DATABASE=munim_ai
DB_USERNAME=root
DB_PASSWORD=

OPENAI_API_KEY=        # optional, for the AI assistant
```

Create the tables, add the demo company and start:

```bash
php artisan migrate
php artisan db:seed                              # roles, permissions, demo company and users
php artisan db:seed --class=DemoDataSeeder       # optional: sample invoices, payroll, expenses
php artisan storage:link
touch storage/installed                          # skip the web installer (or open /install instead)

composer dev                                     # app + queue + logs + Vite, all together
```

Open **http://127.0.0.1:8000** and sign in with a demo account from the table above. Change the passwords before you put real data in.

## Deploy on shared hosting

The live demo runs on ordinary shared hosting (Hostinger, PHP 8.4, MySQL), with no Docker or VPS. [`deploy/munim-demo.sh`](deploy/munim-demo.sh) is the script that ships it. What makes it work:

- **App outside the web root.** The code and `.env` live in `~/apps/munim`; only the `public/` files go into `public_html`, with an `index.php` that loads the app from there and calls `$app->usePublicPath(__DIR__)`.
- **Build locally, upload the result.** Shared hosts often disable `proc_open`, which Composer needs, so `vendor/` and the Vite build are made on your machine and uploaded over SSH.
- **No Redis needed.** Use `QUEUE_CONNECTION=database`, `CACHE_STORE=database`, `SESSION_DRIVER=database` and a cron job running `php artisan queue:work --stop-when-empty` every minute.
- **Public demo mode.** Set `APP_DEMO=true` to switch off AI calls and make account and system settings read-only ([`DemoMode` middleware](app/Http/Middleware/DemoMode.php)). A nightly `migrate:fresh --seed` keeps the demo clean.

## Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Laravel 13, PHP 8.3+ |
| Frontend | React 18, Inertia.js 2, Vite |
| UI | Tailwind CSS 3, shadcn/ui, Radix UI, Recharts |
| Auth & roles | Laravel Sanctum, Spatie Permission, two-factor login |
| AI | OpenAI PHP SDK |
| Documents | DomPDF (invoices, payslips), Maatwebsite Excel (exports) |
| Records | Spatie Activitylog (audit trail), Spatie Backup, Spatie Media Library |
| Database | MySQL 8 |

## Project structure

```
munim-ai/
├── app/
│   ├── Http/Controllers/       # 40 controllers, grouped by module
│   ├── Http/Middleware/        # incl. DemoMode and the installer check
│   └── Models/                 # 61 Eloquent models
├── database/
│   ├── migrations/             # 31 migrations
│   └── seeders/                # roles and permissions, demo company, sample data
├── resources/js/
│   ├── Pages/                  # 121 Inertia React pages, one folder per module
│   └── components/             # layout and shadcn/ui components
├── routes/
│   ├── web.php                 # app routes, each module behind its permission
│   └── api.php                 # Sanctum REST API
└── deploy/munim-demo.sh        # shared-hosting deploy used by the live demo
```

## FAQ

**Is Munim AI free for commercial use?**
Yes. It is MIT licensed: use it, change it and use it in client work.

**Does it handle Indian GST and TDS?**
Yes. Invoices carry GST and TDS, amounts are shown in rupees with Indian number formatting, and the Tax module holds GST and TDS settings and reports.

**Do I need an OpenAI key?**
No. Everything except the AI assistant works without one.

**Can one install run several companies?**
Yes. Data is scoped by company, and each company can have branches.

**Where is my data stored?**
On your own server, in your own MySQL database. Nothing is sent anywhere unless you use the AI assistant, which sends your question and a summary of your figures to OpenAI.

**Was this called AI-FMS before?**
Yes. The project started as AI-FMS and was renamed Munim AI in December 2026. The old GitHub address redirects here.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to set up the project and send your first pull request, and see [CHANGELOG.md](CHANGELOG.md) for what changed in each release. Found a security problem? Report it privately as explained in [SECURITY.md](SECURITY.md). If Munim AI saves you time, **[give it a ⭐ star](https://github.com/lalitaryan1993/munim-ai/stargazers)** so other businesses and developers can find it.

## Author

Built by **[Lalit Aryan](https://lalitaryan.com)**, AI engineer and full-stack developer from Haryana, India.

[![Website](https://img.shields.io/badge/lalitaryan.com-16a34a?style=flat-square&logo=googlechrome&logoColor=white)](https://lalitaryan.com/projects/ai-fms/)
[![GitHub](https://img.shields.io/badge/GitHub-lalitaryan1993-181717?style=flat-square&logo=github)](https://github.com/lalitaryan1993)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-lalit--aryan-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/lalit-aryan/)
[![X](https://img.shields.io/badge/X-lalitkumar1993-000000?style=flat-square&logo=x)](https://x.com/lalitkumar1993)

Need Munim AI set up or customised for your business? Get in touch through [lalitaryan.com](https://lalitaryan.com).

## License

[MIT](LICENSE) © 2026 Lalit Aryan
