import { Controller, Get } from '@nestjs/common'
import { InjectDataSource } from '@nestjs/typeorm'
import { DataSource } from 'typeorm'

@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  @Get()
  async check() {
    const database = this.dataSource.isInitialized ? 'up' : 'down'
    if (database === 'up') await this.dataSource.query('SELECT 1')
    return { status: database === 'up' ? 'ok' : 'degraded', database, timestamp: new Date().toISOString() }
  }
}
