import 'reflect-metadata';
import express from 'express';
import { engine } from 'express-handlebars';
import session from 'express-session';
import path from 'path';
import bcrypt from 'bcryptjs';
import { AppDataSource } from './config/database';
import { User } from './entities/User';
import routes from './routes';

const app = express();
const PORT = process.env.PORT || 3000;

// Handlebars setup
app.engine(
  'hbs',
  engine({
    extname: 'hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    helpers: {
      eq: (a: any, b: any) => a === b,
      gt: (a: any, b: any) => a > b,
      formatDate: (date: Date) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      },
      json: (obj: any) => JSON.stringify(obj),
      lowercase: (str: string) => str ? str.toLowerCase() : '',
      firstLetter: (name: string) => name ? name.charAt(0).toUpperCase() : '?',
    },
  })
);
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Make session data available to views
app.use((req: any, res, next) => {
  res.locals.user = req.session && req.session.userId ? {
    id: req.session.userId,
    name: req.session.userName,
    email: req.session.userEmail,
    role: req.session.userRole,
  } : null;
  res.locals.error = req.query.error || null;
  res.locals.success = req.query.success || null;
  next();
});

// Routes
app.use(routes);

// Error handler for 404
app.use((req, res) => {
  res.status(404).render('errors/404', { title: 'Page Not Found' });
});

// Initialize database and start server
AppDataSource.initialize()
  .then(async () => {
    console.log('Database connected successfully');

    // Seed default admin user if no users exist
    const userRepo = AppDataSource.getRepository(User);
    const userCount = await userRepo.count();
    
    if (userCount === 0) {
      const adminUser = userRepo.create({
        fullName: 'Administrator',
        email: 'admin@example.com',
        role: 'admin',
        status: 'active',
        password: await bcrypt.hash('admin123', 10),
        departmentId: null,
      });
      await userRepo.save(adminUser);
      console.log('Default admin user created: admin@example.com / admin123');
    }

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error during Data Source initialization:', error);
  });
