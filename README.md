# SectionHub PRD

## Document Status

- Date: April 2, 2026
- Product: SectionHub
- Product type: internal admin console for Shopify section commerce operations
- PRD source: derived from the routed app, services, models, APIs, seed data, and product guides in this repository
- Product stage: internal MVP with live workflows plus several production-hardening gaps

## Product Summary

SectionHub is an internal admin platform for managing reusable Shopify Liquid storefront sections as sellable catalog products. Internal operators can create and publish sections, organize them with categories and tags, package them into bundles, inspect orders and customers, monitor installs and revenue, and operate the system through admin settings, API credentials, and audit activity.

This repository currently implements the admin side of the business. It does not implement a merchant-facing storefront, checkout flow, or public marketplace UI.

## Repository Reality

The active product is implemented through:

- `app/` for routed pages, route handlers, and server actions
- `lib/sectionhub/` for business services and analytics logic
- `lib/models/` for MongoDB schemas
- `components/shared/` and `components/ui/` for the routed UI shell and reusable primitives
- `scripts/seed-mongodb.js` for seeded demo data

The repository also contains prototype or mock artifacts that are not wired into the live routes:

- `components/sectionhub/screens/`
- `components/sectionhub/layout/index.jsx`
- `lib/data/sectionhub/*`

Those files are still useful as design references, but they are not the current source of truth for runtime behavior.

## Problem Statement

The business needs one internal system to:

- manage a catalog of reusable Shopify sections
- control section publishing state and merchandising metadata
- group sections into sellable bundles
- understand installs, revenue, active shops, and top-performing content
- manage admin access, API credentials, and operational maintenance
- keep an audit trail of important administrative changes

Without SectionHub, those workflows would be spread across docs, manual DB changes, spreadsheets, and disconnected tools.

## Goals

- Make sections the central business object and manage their full lifecycle.
- Give internal staff a single place to run catalog, analytics, and ops workflows.
- Tie catalog activity to commercial signals like installs, orders, shops, and revenue.
- Support fast iteration on premium Shopify section products.
- Keep the MVP lightweight enough for internal use while preserving a clear path to production hardening.

## Non-Goals

- Public marketplace browsing for merchants
- Checkout or payment processing UI
- Merchant account login
- Theme delivery or deployment automation to customer stores
- Real-time collaboration
- Fine-grained RBAC beyond the current authenticated admin shell

## Primary Users

| User | Need |
| --- | --- |
| Admin operator | Manage sections, bundles, settings, credentials, and maintenance |
| Catalog editor | Create and update section content and metadata |
| Ops or support stakeholder | Review installs, orders, customers, and activity logs |
| Business stakeholder | Monitor dashboard and analytics output |

External shops and customers are modeled as business entities in the data layer, but they are not authenticated users of this app.

## Product Scope Snapshot

| Module | Current scope | Status |
| --- | --- | --- |
| Authentication | Email/password login, logout, password reset token flow, session cookie | Live |
| Dashboard | Summary cards, installs chart, revenue trend, top sections, activity feed | Live |
| Sections | List, filter, create, edit, publish, delete | Live with gaps |
| Bundles | List, create, publish/draft toggle | Live with gaps |
| Categories | List and update category metadata | Live |
| Tags | List and create tags | Live |
| Analytics | 7D/30D/90D backend-driven metrics and charts | Live |
| Orders | Read-only list with filters | Live |
| Customers | Read-only customer/shop overview | Live |
| Activity Log | Read-only audit list with filters | Live with gaps |
| Settings | General, API keys, team, notifications, advanced, maintenance | Live with gaps |

## Functional Requirements

### 1. Authentication and Access

- All dashboard routes must require an authenticated session.
- Users must be able to log in with email and password.
- Users must be able to log out and clear their session.
- Users must be able to request a password reset token and complete a password reset.
- The system must support a bootstrap admin account from environment configuration for local and internal setups.
- Sessions currently use a 7-day cookie-backed token model.

Current implementation notes:

- Access control is route-level only. Any authenticated team member can reach the dashboard shell.
- Team roles are stored as `ADMIN` or `EDITOR`, but the routed app does not yet enforce role-specific permissions.
- Password reset currently generates a token in-app; it does not send a real email.

### 2. Dashboard

- The dashboard must show top-level operational and commercial metrics:
  total sections, total installs, monthly revenue, and active shops.
- The dashboard must show installs for the current week.
- The dashboard must show top sections by installs.
- The dashboard must show recent administrative activity.
- The dashboard must show a revenue trend chart.
- The dashboard must show recently updated sections.

Dashboard metrics are backend-driven from MongoDB data rather than static placeholders.

### 3. Sections

- Sections are the core product entity in the system.
- A section record must support:
  name, slug, descriptions, category, tags, pricing, access type, license type, version history, previews, documentation, compatibility, SEO metadata, and publishing flags.
- Admins must be able to browse sections in a list view.
- Admins must be able to filter sections by search term, category, tag, status, pricing, and sort order.
- Admins must be able to create a new section.
- Admins must be able to edit an existing section.
- Admins must be able to publish a section.
- Admins must be able to delete a section.
- Section writes must create activity log entries and revalidate affected pages.
- Deleting a section must also remove downstream install events, daily metrics, and bundle references.

Current implementation notes:

- The create flow captures broad product metadata and writes it to MongoDB.
- Version entries are appended automatically when a section is saved with a version value.
- Publish validation currently checks the core readiness fields, but validation logic differs between the server action path and the API route path.
- The routed create page shows a Liquid upload area, but section asset upload is not actually persisted yet.
- The routed create and edit flows currently use preview URLs rather than binary preview uploads.
- The routed edit page exposes only a subset of section fields directly; many values are preserved through hidden inputs instead of being fully editable.
- `Preview`, `Duplicate`, and `Unpublish` controls on the edit screen are UI-only today.

### 4. Bundles

- A bundle must group multiple sections into a sellable package.
- A bundle must support:
  name, slug, short description, niche, access type, visibility, status, price, compare-at price, and included section IDs.
- Admins must be able to list bundles and filter by status.
- Admins must be able to create a new bundle by selecting one or more sections.
- Admins must be able to move a bundle between draft and active states.
- The UI must show bundle savings and included section summaries.

Current implementation notes:

- The routed UI supports bundle creation and status toggling.
- The service layer supports upsert behavior, but the routed app does not currently provide a full bundle edit screen.
- There is no routed delete/archive workflow beyond status changes.

### 5. Categories and Tags

- Categories must organize sections into storefront-facing groups.
- Categories must support:
  name, slug, description, icon, parent category, sort order, visibility, featured flag, and status.
- Tags must support:
  name, slug, color, and usage count across sections.
- Admins must be able to review and update category metadata.
- Admins must be able to review tags and create new tags.

Current implementation notes:

- The category route is optimized for updating existing categories, although the action layer can technically create a new one if no ID is supplied.
- The tag route supports listing and creation, but not a dedicated edit or delete workflow.

### 6. Analytics

- Analytics must be backend-driven from real MongoDB records.
- Analytics must support at least `7D`, `30D`, and `90D` ranges.
- Analytics must calculate and display:
  installs, revenue, active shops, and conversion rate.
- Analytics must compare the current period with the immediately previous period of the same length.
- Analytics must show:
  revenue over time, recent installs, top sections, and category breakdown.
- The dashboard and analytics page should share the same insights layer where practical.

Current implementation notes:

- Analytics reads sections, categories, install events, paid orders, shops, and activity logs.
- Export buttons and the "View All Feed" CTA are present in UI but not implemented.

### 7. Orders

- Admins must be able to review orders and purchases in a read-only operational view.
- Orders must expose:
  order number, customer, shop, amount, payment provider, status, purchase date, and purchased items.
- Admins must be able to filter orders by search term, status, and provider.

Current implementation notes:

- Orders are currently read-only.
- The repo does not include refund, manual adjustment, or fulfillment workflows.

### 8. Customers and Shops

- Admins must be able to browse customer and shop records tied to purchases and installs.
- Customer/shop views must show:
  name, email, domain, total spent, installs, and status.

Current implementation notes:

- Customers are read-only in the routed app.
- Shops are modeled separately from customers and linked through the data layer.

### 9. Activity Log

- The system must record important administrative actions in an activity log.
- Activity entries must include actor, action, entity type, entity ID, entity label, and timestamp.
- Admins must be able to filter activity by user and action type.

Current implementation notes:

- Activity logging is triggered from server actions for catalog and settings mutations.
- The activity route shows synthetic resource IDs and IP addresses for presentation.
- The export button is not implemented.

### 10. Settings and Operations

- General settings must support site name, default currency, site logo, and maintenance mode.
- API settings must support creating and regenerating API credentials.
- Team management must support adding members, assigning a role, and activating/deactivating access.
- Notification settings must support channel toggles for critical email, digest email, Slack, and product alerts.
- Advanced settings must support strict mode, public API docs, audit retention days, and database maintenance.
- Database maintenance must remove stale sessions, expired or used reset tokens, and old activity logs.

Current implementation notes:

- Default currency is currently hardcoded to USD in the routed UI.
- The app supports only one active API credential pattern in practice.
- API secrets are generated and stored in the database, but production-grade secret handling still needs hardening.
- `maintenanceMode`, `strictMode`, and `allowPublicApiDocs` are persisted settings, but they are not yet enforced elsewhere in the app.

### 11. Search and Navigation

- The app shell must provide grouped sidebar navigation for content, taxonomy, insights, and system areas.
- The header search must suggest routes and section edit destinations.
- Section search should support both page-level filters and shell-level shortcut navigation.

## Core Data Model

| Entity | Purpose | Key fields |
| --- | --- | --- |
| `AdminUser` | Internal authenticated user | name, email, password hash, role, active state |
| `Session` | Login session token | token, user, expiry |
| `PasswordResetToken` | Password reset flow | token, user, expiry, usedAt |
| `Category` | Section grouping | name, slug, icon, parent, visibility, featured, status |
| `Tag` | Section labeling | name, slug, color |
| `Section` | Core catalog product | name, slug, category, tag IDs, pricing, status, visibility, versions, previews, docs, compatibility, SEO |
| `Bundle` | Package of sections | name, slug, status, visibility, pricing, compare-at, installs, section IDs |
| `Customer` | Purchasing business record | name, email |
| `Shop` | Storefront record linked to a customer | domain, customer, plan type, status |
| `Order` | Purchase event | order number, customer, shop, amount, currency, provider, status, items |
| `InstallEvent` | Section installation event | section, shop, status, installedAt |
| `SectionDailyMetric` | Daily section performance rollup | section, date, installs, revenue, active shops |
| `ActivityLog` | Audit record | actor, action, entity type, entity ID, entity label, metadata |
| `Setting` | Key-value system configuration | key, JSON value, updatedBy |
| `ApiCredential` | Integration credential | client ID, secret value, status, rotatedAt |

## Key User Flows

### Create and publish a section

1. Admin opens `Sections -> Upload Section`.
2. Admin enters product metadata, pricing, preview URL, documentation, compatibility, and publishing settings.
3. The form submits through `saveSectionAction`.
4. The service writes the section, appends version data, creates an activity log entry, and revalidates pages.
5. Admin can later publish the section from the edit view through `publishSectionAction`.

### Create a bundle

1. Admin opens `Bundles`.
2. Admin enters bundle metadata and selects one or more sections.
3. The form submits through `saveBundleAction`.
4. The service writes the bundle and logs the mutation.
5. Admin can move the bundle between `DRAFT` and `ACTIVE`.

### Review performance

1. Admin opens `Dashboard` for a compact operational summary.
2. Admin opens `Analytics` for 7D, 30D, or 90D performance views.
3. The analytics insights layer reads installs, paid orders, shops, sections, categories, and logs.
4. The UI renders deltas, trends, recent installs, top sections, and category mix.

### Run an ops workflow

1. Admin opens `Settings`.
2. Admin updates branding, rotates API credentials, adds team members, or runs database maintenance.
3. Each mutation writes settings data, updates records, and creates an activity log entry.

## Success Metrics

SectionHub should be considered successful when it improves:

- section throughput: new sections created, edited, and published
- catalog quality: completeness of metadata and publish-ready records
- merchandising output: bundles created and activated
- commercial visibility: installs, paid orders, revenue, active shops, conversion
- operational control: audit coverage, team access management, credential rotation, maintenance completion

The current app already surfaces the following measurable metrics:

- total sections
- installs
- revenue
- active shops
- conversion rate
- top sections
- category performance
- recent installs
- order and customer records
- administrative activity

## Non-Functional Requirements

- MongoDB must remain the system of record.
- The app must support responsive desktop and mobile admin views.
- All write flows should pass through auditable server-side mutations.
- Views that depend on recent mutations should revalidate after successful writes.
- The seeded local environment should produce enough realistic sample data to exercise dashboard and analytics features.

## Release Gaps Before Production

The current codebase is a strong internal MVP, but these items should be treated as next-phase requirements before production release:

- implement real section asset upload and storage for Liquid files and packaged assets
- expose full section edit parity instead of preserving many fields through hidden inputs
- add routed bundle edit and delete workflows
- implement CSV export actions for analytics and activity
- enforce team roles with real RBAC
- enforce stored flags like maintenance mode and strict mode in runtime behavior
- harden API credential storage and handling
- replace local password reset token display with real delivery
- unify publish validation rules across server action and API paths

## Local Development Snapshot

### Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- MongoDB + Mongoose
- Lucide React

### Environment

Set these values explicitly for local development:

- `MONGODB_URI`
- `SECTIONHUB_ADMIN_NAME`
- `SECTIONHUB_ADMIN_EMAIL`
- `SECTIONHUB_ADMIN_PASSWORD`

If `MONGODB_URI` is not provided, the app falls back to `mongodb://127.0.0.1:27017/sectionhub`.

### Run locally

```bash
npm install
npm run db:seed
npm run dev
```

The seed script creates:

- 1 bootstrap admin user
- 6 sections
- 2 bundles
- 6 categories
- 6 tags
- 8 customer and shop profiles
- sample orders, install events, settings, API credentials, and activity logs

## Final PRD Summary

SectionHub is an internal commerce and operations console for a Shopify section business. The product is already delivering its core MVP value through catalog management, bundle packaging, analytics, and admin operations. The next milestone is not a rewrite; it is production hardening of the workflows that are already present in the codebase.
