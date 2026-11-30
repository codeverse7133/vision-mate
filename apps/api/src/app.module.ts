import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { HealthModule } from './health/health.module'
import { ProjectsModule } from './projects/projects.module'
import { Project } from './projects/project.entity'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>('DATABASE_URL', 'postgresql://webpilot:webpilot_dev@localhost:5432/webpilot'),
        entities: [Project],
        synchronize: false,
        migrationsRun: false,
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),
    HealthModule,
    ProjectsModule,
  ],
})
export class AppModule {}
