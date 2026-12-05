# TaskFlow Pro — Simple Task Manager

A clean, responsive task manager built with **only HTML5, CSS3 and vanilla JavaScript**
(no frameworks, no libraries, no backend). Data is saved in **LocalStorage**; sample data is loaded once from
local JSON files using the native `fetch()` API.

## How to run (Live Server required)
`fetch()` does not work on `file://`, so open the folder with a local server:
1. VS Code → install the **Live Server** extension.
2. Open the `taskflow-pro` folder, right-click `index.html` → **Open with Live Server**.
3. (Alternative) `python -m http.server 8000` and open http://localhost:8000.

## Login
| Email | Password |
|---|---|
| demo@taskflow.pro | Demo@123 |

This account comes with sample tasks and 4 projects. Every new signup gets its own empty workspace.
If the sample data in `data/` changes, raise `DATA_VERSION` in `js/fetch-data.js` so browsers reload it.

## Features
1. **Login / Signup / Logout** (plus a simulated forgot-password page). Each user has separate data.
2. **Tasks:** create, edit, complete (tick) and delete, with Undo.
3. **Task details:** title, description, due date, priority (Low / Medium / High), project, category.
4. **Views:** All, Today, Upcoming, Completed. Overdue tasks are highlighted in red.
5. **Search + filters:** search by text; filter by priority, status, project and due date; sort.
6. **Dashboard:** total / completed / pending / overdue / due-today counts, overall progress bar,
   today's tasks, upcoming deadlines, overdue list and project progress.
7. **Projects:** create, edit, delete; project details page with progress and its tasks.
8. **Calendar:** month view; click a day to see or add its tasks; drag a task to another day to reschedule (desktop).
9. **LocalStorage**, **light / dark / system theme**, **mobile responsive** layout.

## Folder structure
```
index.html            landing page
404.html
auth/                 login.html, signup.html, forgot-password.html
pages/                dashboard, tasks, today, upcoming, completed, calendar,
                      projects, project-details, settings
css/                  style, components, material, animations, dashboard, projects,
                      calendar, auth, landing, responsive
js/                   storage      LocalStorage wrapper, date helpers, preferences
                      fetch-data   loads the JSON files and seeds LocalStorage
                      pagination   pager for long task lists
                      app          sidebar/topbar, theme, toast, modal, menu, login helpers
                      tasks        task model, task form, task list pages
                      projects     project model, projects page, project details page
                      dashboard    dashboard page
                      calendar     calendar page
                      settings     profile, password, theme, reset data
                      auth         login / signup / forgot password
                      landing      landing page
data/                 tasks.json, projects.json, categories.json
assets/               logos
```

## LocalStorage keys
`taskflow_users`, `taskflow_tasks`, `taskflow_projects`, `taskflow_categories`, `taskflow_preferences`,
`taskflow_current_user`, `taskflow_data_version`. Other users get their own copies, e.g. `taskflow_tasks_U-1002`.
Reset: Settings → Reset my data, or DevTools → Application → Local Storage → Clear.

## Honest limitations
- **Authentication is NOT secure.** It is a frontend-only demo; anyone can read or edit LocalStorage.
- Forgot password sends no email.
- Data is stored per browser; there is no sync between devices.

## Testing checklist
- [ ] Run through Live Server; landing page loads with no console errors
- [ ] Log in with demo@taskflow.pro; wrong password shows an error; log out
- [ ] Sign up a new account → empty workspace
- [ ] Create, edit, complete and delete a task (and Undo)
- [ ] Today / Upcoming / Completed tabs show the right tasks
- [ ] Search, filters and sort; pagination appears only with more than 10 tasks
- [ ] Create a project, open it, add / assign / remove tasks
- [ ] Calendar: change month, click a day, add a task, drag a task to another day
- [ ] Switch light / dark theme and reload
- [ ] Resize to ~390px width: no horizontal scroll, sidebar becomes a drawer
