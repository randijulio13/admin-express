"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const database_1 = require("./config/database");
const User_1 = require("./entities/User");
const Department_1 = require("./entities/Department");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
    'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
    'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
    'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
    'Kenneth', 'Dorothy', 'Kevin', 'Carol', 'Brian', 'Amanda', 'George', 'Melissa',
    'Edward', 'Deborah', 'Ronald', 'Stephanie', 'Timothy', 'Rebecca', 'Jason', 'Sharon',
    'Jeffrey', 'Laura', 'Ryan', 'Cynthia', 'Jacob', 'Kathleen', 'Gary', 'Amy',
    'Nicholas', 'Angela', 'Eric', 'Shirley', 'Jonathan', 'Anna', 'Stephen', 'Brenda',
    'Larry', 'Pamela', 'Justin', 'Emma', 'Scott', 'Nicole', 'Brandon', 'Helen',
    'Benjamin', 'Samantha', 'Samuel', 'Katherine', 'Frank', 'Christine', 'Gregory', 'Debra',
    'Raymond', 'Rachel', 'Alexander', 'Catherine', 'Patrick', 'Carolyn', 'Jack', 'Janet',
    'Dennis', 'Ruth', 'Jerry', 'Maria'
];
const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
    'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
    'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
    'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
    'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
    'Carter', 'Roberts'
];
const roles = ['admin', 'manager', 'editor', 'user'];
const statuses = ['active', 'active', 'active', 'inactive', 'suspended'];
const departments = [
    { name: 'Engineering', description: 'Software development team', location: 'Building A' },
    { name: 'Marketing', description: 'Marketing and communications', location: 'Building B' },
    { name: 'Sales', description: 'Sales and business development', location: 'Building C' },
    { name: 'HR', description: 'Human resources', location: 'Building A' },
    { name: 'Finance', description: 'Accounting and finance', location: 'Building B' },
    { name: 'Design', description: 'UI/UX design team', location: 'Building C' },
];
function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
async function seed() {
    try {
        await database_1.AppDataSource.initialize();
        console.log('Database connected');
        const userRepo = database_1.AppDataSource.getRepository(User_1.User);
        const deptRepo = database_1.AppDataSource.getRepository(Department_1.Department);
        // Clear existing data (optional - remove if you want to keep existing)
        console.log('Clearing existing data...');
        await userRepo.clear();
        await deptRepo.clear();
        // Seed departments
        console.log('Seeding departments...');
        const createdDepts = await deptRepo.save(departments.map(d => deptRepo.create(d)));
        console.log(`Created ${createdDepts.length} departments`);
        // Seed admin user
        console.log('Seeding admin user...');
        const adminUser = userRepo.create({
            fullName: 'Administrator',
            email: 'admin@example.com',
            role: 'admin',
            status: 'active',
            password: await bcryptjs_1.default.hash('admin123', 10),
            departmentId: randomItem(createdDepts).id,
        });
        await userRepo.save(adminUser);
        // Seed 50 test users
        console.log('Seeding 50 test users...');
        const usedEmails = new Set();
        const users = [];
        for (let i = 0; i < 50; i++) {
            const firstName = randomItem(firstNames);
            const lastName = randomItem(lastNames);
            const fullName = `${firstName} ${lastName}`;
            let email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1, 999)}@example.com`;
            while (usedEmails.has(email)) {
                email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1, 999)}@example.com`;
            }
            usedEmails.add(email);
            const user = userRepo.create({
                fullName,
                email,
                role: randomItem(roles),
                status: randomItem(statuses),
                password: await bcryptjs_1.default.hash('password123', 10),
                departmentId: Math.random() > 0.2 ? randomItem(createdDepts).id : null,
                createdAt: new Date(Date.now() - randomInt(0, 90) * 24 * 60 * 60 * 1000),
            });
            users.push(user);
        }
        await userRepo.save(users);
        console.log(`Created ${users.length} users`);
        console.log('\n✅ Seeding complete!');
        console.log('Admin login: admin@example.com / admin123');
        console.log('User login: any email / password123');
        process.exit(0);
    }
    catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}
seed();
//# sourceMappingURL=seed.js.map