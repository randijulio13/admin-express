import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Department } from '../entities/Department';
import { User } from '../entities/User';

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: 'database.sqlite',
  synchronize: true,
  logging: false,
  entities: [Department, User],
});
