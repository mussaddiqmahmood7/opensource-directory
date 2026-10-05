# TiloBox Workspace Rules

These rules apply universally to all tasks in this project. You MUST follow them strictly.

## 1. Documentation-First & Dual-Read Approach

Before writing any code or making architectural changes, you MUST:

1. **Read `docs/PROJECT-DESCRIPTION.md` and its linked detailed specifications**: To understand the project goals, features, and what we are building. If you are confused about any feature or how it works, check these files first.
2. **Read `docs/project-tree.md`**: To see the Master Map of all files and folders in the project.
3. **Read `docs/modules/[module-name].md`**: To find the strict Dependency Tracking summary (`Uses` / `Used By`) for the specific component you are about to modify. This ensures you know exactly which other files rely on this code before you change it.

## 2. Phase Continuity System

This project is built in **4 phases**. Before starting any work, you MUST:

1. **Read `docs/phases/PHASE-STATUS.md`**: To see which phases are done, in-progress, or pending.
2. **Read `docs/phases/phase-N.md`**: For the phase you are about to execute — it contains every file to create, every package to install, exact code patterns, and acceptance criteria.
3. **After completing a phase**: Update `PHASE-STATUS.md`, `project-tree.md`, and `docs/modules/*.md` with all changes.

## 3. File Size Constraint

No single file (code or markdown) should exceed **300 lines**. If a file grows beyond 300 lines, you must refactor it into smaller, logically divided modules/components, and register the new files in the corresponding module documentation.

## 4. Architecture (Feature-Sliced Design)

- **Module Isolation**: Everything belongs to a specific domain module (e.g., Listings, Admin, MCP) or the `Shared` module.
- **Business Logic**: Must be isolated per module. Business logic functions or state management are strictly tied to their module and MUST NOT be reused across different modules.

## 5. Standardized Styling

- Always use **Tailwind CSS**.
- The theme of the whole website must be standardized (consistent heading sizes, weights, body text, sub-headings). Avoid complex, unnecessary Tailwind logic. Keep styling simple, robust, and completely consistent.

## 6. TiloBox Listing Workflow (Pure Web Application Standard)

For every task that discovers, researches, inserts, audits, revises, or prepares publication of a TiloBox listing through MCP, you MUST activate and read `.agents/skills/tilobox-seo-curator/SKILL.md` before research or writes.

- **Mandatory Web Application Standard**: TiloBox is strictly a directory for pure open-source websites, turnkey web applications, and web SaaS platforms. You MUST strictly follow [inclusion-criteria.md](skills/tilobox-seo-curator/references/inclusion-criteria.md).
- **Hard Disqualifications**: NEVER add developer libraries/SDKs, CLI tools, desktop-only apps, DevOps/cloud plumbing (e.g. service meshes, K8s, firewalls), static site compilers, or embed widgets.
- **13 Controlled Categories**: Every listing must strictly map into one of the 13 defined categories. Never use loose substring matching.
- Its linked quality policy and MCP contract are authoritative for all agent-created listings.

> [!TIP]
> If you are tasked with creating a new file or updating an existing one, use the `documentation_manager` skill to handle the documentation updates properly.
