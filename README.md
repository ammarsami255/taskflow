# TaskFlow

A modern project and task management workspace for individuals and small teams. TaskFlow is a
client-only single-page app: there is no backend, account, or API key, and all data is persisted in
the browser's `localStorage`.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Lucide icons
- React Router
- clsx + tailwind-merge

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on **http://localhost:12000** (port 12001 is used by the production preview).

On Windows, double-click **`run.bat`** to start Vite on **http://localhost:2345**. The script checks for Node.js, installs dependencies when needed, and keeps the terminal open if startup fails.

```bash
npm run build
npm run preview
```

`npm run preview` serves the production bundle on **http://localhost:12001**.

Other scripts:

- `npm run typecheck` — strict TypeScript check.
- `npm run build` — typecheck and production build.

## Features

- **Dashboard** — active projects, task totals, completion and overdue stats, productivity chart,
  project progress, recent activity, and upcoming deadlines.
- **Projects** — create, edit, delete, search, sort, assign colors, deadlines, descriptions, and open
  project detail pages with task board/list views.
- **Tasks** — create, edit, duplicate, delete, complete, prioritize, search, filter, and sort; all
  statuses and priorities from the brief.
- **Kanban board** — four columns with native drag-and-drop, drop placeholders, reordering within a
  column, and accessible "Move to" actions in each card menu.
- **Calendar** — monthly grid with task chips, month navigation, day inspection, completion toggles,
  and date-prefilled task creation.
- **Analytics** — completion rate, weekly throughput, cycle time, streak, priority/status breakdowns,
  project progress, and generated insights.
- **Settings** — light/dark/system themes, profile and workspace customization, JSON export, and a
  sample-data reset.
- **Command palette** — `Ctrl/Cmd + K` for navigation, actions, and task/project search.
- **Responsive shell** — collapsible desktop sidebar, mobile navigation drawer, and layouts for
  desktop, tablet, and phone.

## Keyboard shortcuts

- `Ctrl/Cmd + K` — open or close the command palette.
- `N` — create a new task when no dialog or input is focused.
- `Esc` — close dialogs, menus, and the command palette.
- Arrow keys + `Enter` — move through command palette results.

## Persistence

State is stored under the `taskflow:v1` localStorage key. The first launch seeds five realistic
projects, 37 tasks, and an activity history. Use **Settings → Data** to export a JSON snapshot or
restore the sample workspace. If the stored value is malformed, the app falls back to seed data.

## Project structure

```
src/
  components/
    charts/       Area, bar, and donut visualizations
    layout/       App shell, sidebar, topbar, command palette
    ui/           Buttons, cards, dialogs, fields, badges, menus, toasts
  features/
    board/        Kanban board and drag-and-drop
    dashboard/    Activity, deadlines, project progress widgets
    projects/     Project create/edit dialog
    tasks/        Task editor, rows, actions menu
  lib/            Date helpers, selectors, constants, seed data, utils
  pages/          Dashboard, projects, tasks, board, calendar, analytics, settings, 404
  store/          Context + reducer store with localStorage persistence
  types.ts        Shared domain types
```

## Notes

- Inter is loaded from Google Fonts with a system-font fallback; no other external assets are
  required.
- The app is fully client-side, so clearing browser storage removes the workspace.
