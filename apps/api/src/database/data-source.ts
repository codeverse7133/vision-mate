import 'reflect-metadata'
import dotenv from 'dotenv'
dotenv.config({ path: '../../.env' })
import { DataSource } from 'typeorm'
import { Project } from '../projects/project.entity'

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL ?? 'postgresql://webpilot:webpilot_dev@localhost:5432/webpilot',
  entities: [Project],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  migrationsTableName: 'typeorm_migrations',
})
