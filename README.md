<h1 align="center">DSS Workspace</h1>

<h3 align="center">Less noise. More progress.</h3>

<p align="center"><b>A lightweight collaborative workspace for modern teams.</b><br>Organize projects, manage tasks, and keep teamwork focused.</p>

<p align="center">
  <img alt="language: TypeScript" src="https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="frontend: Next.js" src="https://img.shields.io/badge/frontend-Next.js-222222?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="backend: NestJS" src="https://img.shields.io/badge/backend-NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white">
  <img alt="database: PostgreSQL" src="https://img.shields.io/badge/database-PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="ORM: Prisma" src="https://img.shields.io/badge/ORM-Prisma-392366?style=flat-square&logo=prisma&logoColor=white">
  <img alt="workspace: pnpm" src="https://img.shields.io/badge/workspace-pnpm-A57C22?style=flat-square&logo=pnpm&logoColor=white">
  <img alt="monorepo: Turborepo" src="https://img.shields.io/badge/monorepo-Turborepo-333333?style=flat-square&logo=turborepo&logoColor=white">
  <img alt="status: Planning" src="https://img.shields.io/badge/status-Planning-6945A3?style=flat-square">
</p>

<p align="center"><a href="#overview">Overview</a> · <a href="#planned-features">Features</a> · <a href="#design">Design</a> · <a href="#technology">Technology</a> · <a href="#development-status">Status</a> · <a href="#quick-start">Quick start</a> · <a href="#documentation">Documentation</a></p>

> [!NOTE]
> DSS Workspace is in the planning and documentation phase. Features and technologies below describe the intended product, not an available release.

## Overview

DSS Workspace is a team-centric cloud workspace designed to reduce unnecessary complexity in everyday collaboration. It is not a sales CRM or an enterprise resource planning suite.

## Planned features

| Area | Scope |
| --- | --- |
| Personal workspace | Dashboard, pinned tasks, priorities and active timer |
| Teams | Membership, groups and project permissions |
| Projects | Task boards, delegation, deadlines and comments |
| Planning | Calendar and task scheduling |
| Time tracking | One active timer per user, visible in the browser tab |
| Collaboration | Lightweight messaging and file attachments |

## Design

A restrained, accessible interface with light and dark themes, deep purple branding, compact navigation and comfortable content spacing. Approved design concepts will be added as reference assets when available.

## Technology

The planned stack includes Next.js, NestJS, TypeScript, PostgreSQL, Prisma ORM, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, dnd-kit, pnpm and Turborepo.

Prisma 7.10.1 and Socket.IO are approved. See [frozen stack](docs/technical/TECH_STACK.md) and [ORM decision](docs/decisions/ADR-001-ORM.md).

## Development status

- [x] Product concept
- [x] Brand and design concepts
- [x] Functional documentation
- [ ] Technical architecture and database design
- [ ] Repository scaffolding
- [ ] First working release

## Quick start

The application has not been scaffolded yet. Installation and local development instructions will be published with the initial implementation.

## Documentation

- [Product specification](docs/product/PRODUCT_SPEC.md)
- [Functional specification](docs/product/FUNCTIONAL_SPEC.md)
- [Access control](docs/product/ACCESS_CONTROL.md)
- [Design system](docs/design/DESIGN_SYSTEM.md)
- [Architecture](docs/technical/ARCHITECTURE.md)
- [Database design](docs/technical/DATABASE_SCHEMA.md)
- [Roadmap](docs/ROADMAP.md)
- [Agent instructions](AGENTS.md)

Text foundation reviewed and approved; physical database design and original visual assets remain pending. The application is not implemented.

## Contributing

Development follows a simplicity-first approach. See [agent guidelines](AGENTS.md).

## License

Licensing has not yet been finalized.

<p align="center"><b>DSS Workspace</b><br><i>Less noise. More progress.</i></p>
