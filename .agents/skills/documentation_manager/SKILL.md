---
name: documentation_manager
description: Triggers when updating or creating documentation files in the `docs/` directory, specifically `PROJECT-DESCRIPTION.md`, `project-tree.md`, or files inside `docs/modules/`.
---

# Documentation Manager Skill

When you are updating the `docs/` directory, follow these strict rules to ensure perfect Dependency Tracking:

## 1. Documentation Structure
- `docs/PROJECT-DESCRIPTION.md`: The main project overview. Contains goals, feature details, and how things work. Update this when requirements or goals change.
- `docs/project-tree.md`: The Master Directory Map. This just lists the folders and files that exist.
- `docs/modules/[module-name].md`: Contains the detailed documentation for a specific domain module (e.g., Auth, Devices, Shared). Everything belonging to a module goes into its respective file.

## 2. 300 Lines Limit & Splitting
- No markdown file in `docs/` can exceed **300 lines**.
- If a file reaches this limit, you MUST split it (e.g., `docs/modules/auth-ui.md` and `docs/modules/auth-api.md`).

## 3. The Strict Dependency Tracking Template
Every component, function, page, or action MUST be documented using this EXACT template structure (no paragraphs, exact keys):

```markdown
### [File/Component Name]
- **Path:** `path/to/file.tsx`
- **Purpose:** [What it does and its business logic]
- **Uses:** [What other components/utils this file imports]
- **Used By:** [Every file that imports this one]
- **Notes:** [Styling, state, or limitations]
```

## 4. The Dual-Update Rule
When creating a NEW file in the codebase, you MUST:
1. Add its path to `docs/project-tree.md` (the map).
2. Add its strict 5-line summary to the corresponding `docs/modules/[module-name].md` file.

## 5. Current State Only
- NEVER track history (e.g., "Updated on X date", "Previously this was...").
- Simply **replace/overwrite** the documentation block for a component when it changes so it perfectly matches the *current* state of the codebase.
