# Changelog

All notable changes to Munim AI are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/) and versions follow [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-16

First public release under the name **Munim AI** (previously AI-FMS).

### Modules
- Accounting: double-entry journals, chart of accounts, general ledger, trial balance, reconciliation
- Invoicing: sales, purchase, proforma and recurring invoices, credit notes, GST/TDS, PDF, payments, invoice email
- Tax: GST and TDS settings and reports
- Expenses with an approval workflow
- Banking: multiple accounts, transactions, reconciliation, fund transfers
- Payroll: salary structures, payroll runs, payslip PDFs
- HRIS: employee dossier, documents, education, experience, assets, tasks, notes, self-service portal
- Attendance and leave, performance, recruitment and compliance
- Fixed assets, vendors and purchase orders, customers, budgets
- Reports: profit and loss, balance sheet, cash flow, Excel and CSV export
- AI finance assistant (OpenAI, optional)
- Admin: multi-company, branches, 13 roles and 53 permissions, approvals, audit log, backups, notifications

### Added in this release
- Demo mode (`APP_DEMO=true`): AI off, account and system settings read-only
- Public live demo at [munim.lalitaryan.com](https://munim.lalitaryan.com) with a nightly data reset
- Deploy script for shared hosting (`deploy/munim-demo.sh`)
- README with screenshots, install and deploy guides, MIT license
- Contributing guide, security policy, issue templates and a CI build check

[1.0.0]: https://github.com/lalitaryan1993/munim-ai/releases/tag/v1.0.0
