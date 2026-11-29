import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../modules/auth/entities/user.entity';
import { RefreshSession } from '../modules/auth/entities/refresh-session.entity';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  // host: process.env.DATABASE_HOST ?? 'localhost',
  // port: Number(process.env.DATABASE_PORT ?? 5432),
  // username: process.env.DATABASE_USER ?? 'visionmate',
  // password: process.env.DATABASE_PASSWORD ?? 'visionmate_dev',
  // database: process.env.DATABASE_NAME ?? 'visionmate',
  entities: [User, RefreshSession],
  migrations: [`${__dirname}/migrations/*{.ts,.js}`],
  synchronize: false,
  migrationsRun: false,
  logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
};
