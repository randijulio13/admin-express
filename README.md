# Express Admin Template

A modern, spacious admin dashboard template built with **Express.js**, **TypeORM**, **Handlebars**, **Alpine.js**, and **Tailwind CSS**. Features dark mode, authentication, server-side pagination, and a clean, comfortable UI design.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Express.js 4.x |
| **Language** | TypeScript |
| **Database** | SQLite (via TypeORM) |
| **ORM** | TypeORM 0.3.x |
| **Templating** | Handlebars (express-handlebars) |
| **Frontend JS** | Alpine.js 3.x |
| **Styling** | Tailwind CSS 3.x |
| **Auth** | express-session + bcryptjs |

---

## Features

- **Authentication** — Login/logout with session-based auth
- **CRUD Users** — Manage users with roles, status, and departments
- **CRUD Departments** — Manage organizational departments
- **Server-Side Pagination** — Search + paginate large datasets
- **Dark Mode** — Toggle with localStorage persistence
- **Responsive Sidebar** — Collapsible on mobile, spacious on desktop
- **User Profile** — Edit profile, change password, dark mode settings
- **Modern UI** — Rounded corners, soft shadows, comfortable spacing

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone / download the project
cd express-admin

# Install dependencies
npm install

# Build Tailwind CSS
npx tailwindcss -i ./src/styles.css -o ./public/css/style.css

# Seed the database (creates admin + 50 test users)
npx tsx src/seed.ts

# Run the server
npx tsx src/app.ts
```

Open `http://localhost:3000`

**Default login:** `admin@example.com` / `admin123`

### Development Scripts

```bash
# Watch Tailwind CSS for changes
npx tailwindcss -i ./src/styles.css -o ./public/css/style.css --watch

# Run server with auto-reload (in another terminal)
npx tsx watch src/app.ts
```

---

## Project Structure

```
express-admin/
├── src/
│   ├── app.ts                    # Entry point, Express setup
│   ├── seed.ts                   # Database seeder
│   ├── config/
│   │   └── database.ts           # TypeORM + SQLite config
│   ├── controllers/              # Route handlers (CRUD logic)
│   │   ├── authController.ts
│   │   ├── dashboardController.ts
│   │   ├── departmentController.ts
│   │   └── userController.ts
│   ├── entities/                 # TypeORM entities (database tables)
│   │   ├── Department.ts
│   │   └── User.ts
│   ├── middleware/               # Express middleware
│   │   └── auth.ts
│   ├── routes/                   # Route definitions
│   │   └── index.ts
│   ├── views/                    # Handlebars templates
│   │   ├── auth/
│   │   │   ├── login.hbs
│   │   │   └── profile.hbs
│   │   ├── departments/
│   │   │   ├── index.hbs
│   │   │   └── form.hbs
│   │   ├── errors/
│   │   │   └── 404.hbs
│   │   ├── layouts/
│   │   │   └── main.hbs          # Main layout (sidebar, alerts)
│   │   ├── partials/
│   │   │   └── sidebar.hbs
│   │   ├── users/
│   │   │   ├── index.hbs
│   │   │   └── form.hbs
│   │   └── dashboard.hbs
│   └── styles.css                # Tailwind directives
├── public/css/
│   └── style.css                 # Compiled Tailwind output
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## Adding a New Page

Follow these steps to add a new page/module (e.g., "Projects"):

### 1. Create the Entity (Database Table)

Create `src/entities/Project.ts`:

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Project {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  status!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

### 2. Register Entity in Database Config

Edit `src/config/database.ts`:

```typescript
import { Project } from '../entities/Project';

export const AppDataSource = new DataSource({
  // ...existing config
  entities: [Department, User, Project],  // <-- add here
});
```

### 3. Create the Controller

Create `src/controllers/projectController.ts`:

```typescript
import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Project } from '../entities/Project';

const projectRepo = () => AppDataSource.getRepository(Project);
const ITEMS_PER_PAGE = 10;

// ...copy pattern from userController.ts

export const projectController = {
  async index(req: Request, res: Response) {
    // Add pagination + search logic
    const projects = await projectRepo().find({ order: { createdAt: 'DESC' } });
    res.render('projects/index', {
      title: 'Projects',
      projects,
      activeMenu: 'projects',
    });
  },

  async create(req: Request, res: Response) {
    res.render('projects/form', {
      title: 'Create Project',
      project: null,
      activeMenu: 'projects',
    });
  },

  async store(req: Request, res: Response) {
    const { name, description, status } = req.body;
    const project = projectRepo().create({
      name: name.trim(),
      description: description || null,
      status: status || null,
    });
    await projectRepo().save(project);
    res.redirect('/projects?success=Project created');
  },

  // ...edit, update, destroy
};
```

### 4. Add Routes

Edit `src/routes/index.ts`:

```typescript
import { projectController } from '../controllers/projectController';

// Add inside router (after auth middleware):
router.get('/projects', projectController.index);
router.get('/projects/create', projectController.create);
router.post('/projects', projectController.store);
router.get('/projects/:id/edit', projectController.edit);
router.post('/projects/:id', projectController.update);
router.post('/projects/:id/delete', projectController.destroy);
```

### 5. Create Views

Create folder `src/views/projects/` with `index.hbs` and `form.hbs`. Copy from `users/` and adapt.

### 6. Add Sidebar Link

Edit `src/views/partials/sidebar.hbs`:

```html
<a href="/projects"
   class="nav-link {{#if (eq activeMenu 'projects')}}nav-link-active{{else}}nav-link-inactive{{/if}}">
   <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
   </svg>
   Projects
</a>
```

### 7. Restart Server

```bash
npx tsx src/app.ts
```

---

## Adding a New Handlebars Helper

Edit `src/app.ts` in the `helpers` object:

```typescript
helpers: {
  eq: (a: any, b: any) => a === b,
  gt: (a: any, b: any) => a > b,
  uppercase: (str: string) => str ? str.toUpperCase() : '',
  // ...your new helper
}
```

Use in views: `{{uppercase name}}`

---

## Styling Guide

### Tailwind Classes Used

The project uses **Tailwind CSS** with a custom config. Key conventions:

```css
/* Custom components defined in src/styles.css */
.btn-primary     /* Primary button */
.btn-secondary   /* Secondary/outline button */
.btn-danger      /* Delete button */
.card            /* White card with shadow and border */
.input-field     /* Form input styling */
.table-header    /* Table header cell */
.table-cell      /* Table body cell */
.nav-link        /* Sidebar navigation link */
.nav-link-active /* Active sidebar item */
.nav-link-inactive /* Inactive sidebar item */
```

### Dark Mode

All components support dark mode via the `.dark` class:

```html
<div class="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
```

**How it works:**
- Tailwind config has `darkMode: 'class'`
- A blocking script in `<head>` sets `dark` class on `<html>` before render (prevents FOUC)
- Alpine.js handles toggle and saves to localStorage

### Adding Custom Colors

Edit `tailwind.config.js`:

```javascript
colors: {
  primary: {
    // ...existing shades
  },
  custom: {
    50: '#fdf8f6',
    500: '#ea580c',
    // ...etc
  }
}
```

---

## Alpine.js Patterns Used

### Toggle / Dropdown

```html
<div x-data="{ open: false }" @click.outside="open = false">
    <button @click="open = !open">Toggle</button>
    <div x-show="open" x-transition>
        Dropdown content
    </div>
</div>
```

### Loading State on Submit

```html
<form x-data="{ submitted: false }" @submit="submitted = true">
    <button type="submit" :disabled="submitted">
        <svg x-show="!submitted">...</svg>
        <svg x-show="submitted" class="animate-spin">...</svg>
        Submit
    </button>
</form>
```

### Delete Confirmation Modal

```html
<div x-data="{ showDeleteModal: false, deleteUrl: '', deleteName: '' }">
    <button @click="deleteUrl = '/users/1/delete'; deleteName = 'John'; showDeleteModal = true">
        Delete
    </button>
    
    <div x-show="showDeleteModal" x-transition>
        <form :action="deleteUrl" method="POST">
            <button type="submit">Confirm Delete</button>
        </form>
    </div>
</div>
```

---

## Authentication Guide

### How Auth Works

1. **Login** — `POST /login` validates credentials and sets `req.session.userId`
2. **Session** — `express-session` stores session in memory (dev) — use Redis in production
3. **Middleware** — `authMiddleware.requireAuth` checks `req.session.userId` on protected routes
4. **User Data** — `res.locals.user` makes session user available in all views

### Protecting a New Route

```typescript
import { authMiddleware } from '../middleware/auth';

// Already applied in routes/index.ts:
router.use(authMiddleware.requireAuth);

// Everything after this line is protected
router.get('/projects', projectController.index);
```

### Checking User Role in View

```html
{{#if (eq user.role 'admin')}}
    <!-- Only show for admins -->
{{/if}}
```

---

## Pagination & Search Pattern

Controllers use TypeORM QueryBuilder for server-side pagination:

```typescript
const page = parseInt(req.query.page as string) || 1;
const search = (req.query.search as string) || '';
const skip = (page - 1) * ITEMS_PER_PAGE;

const queryBuilder = repo.createQueryBuilder('alias')
  .leftJoinAndSelect('alias.relation', 'rel')
  .orderBy('alias.createdAt', 'DESC')
  .skip(skip)
  .take(ITEMS_PER_PAGE);

if (search.trim()) {
  const term = `%${search.trim().toLowerCase()}%`;
  queryBuilder.where('LOWER(alias.name) LIKE :search', { search: term });
}

const [items, total] = await Promise.all([
  queryBuilder.getMany(),
  countQuery.getCount(),
]);
```

---

## Seeding Database

```bash
# Seed with default admin + 50 test users + 6 departments
npx tsx src/seed.ts

# Or reset and re-seed
rm database.sqlite && npx tsx src/seed.ts
```

### Customizing Seed Data

Edit `src/seed.ts`:
- `firstNames[]` — add more first names
- `lastNames[]` — add more last names
- Change `50` to any number for more/less users

---

## Deployment Tips

### Change Session Secret

Edit `src/app.ts`:

```typescript
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
  // ...
}));
```

Set environment variable in production:
```bash
SESSION_SECRET=your-256-bit-secret-here
```

### Use Production Database

Replace SQLite with PostgreSQL / MySQL in `src/config/database.ts`:

```typescript
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  synchronize: false,  // Use migrations in production
  logging: false,
  entities: [Department, User],
});
```

### Build for Production

```bash
# Compile TypeScript
npm run build

# Run compiled JS
node dist/app.js
```

---

## Common Issues

### "Cannot find module" errors
- Make sure `tsconfig.json` has `"moduleResolution": "node"`
- Run `npm install` to ensure all packages are installed

### Dark mode flashes white on navigation
- The blocking script in `<head>` handles this — don't remove it
- Make sure `darkMode: 'class'` is in `tailwind.config.js`

### Styles not updating
- Run `npx tailwindcss -i ./src/styles.css -o ./public/css/style.css` after adding new classes
- Check that `tailwind.config.js` `content` array includes your new files

---

## License

MIT — Free to use for personal and commercial projects.
