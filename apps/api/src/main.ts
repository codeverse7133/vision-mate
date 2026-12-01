import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { json } from 'express'
import { AppModule } from './app.module'
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false })
  app.use(json({ limit: '8mb' }))
  app.setGlobalPrefix('api/v1')
  app.use(cookieParser())
  app.enableCors({ origin: process.env.CORS_ORIGIN?.split(',').map(value => value.trim()) ?? ['http://localhost:3000'], credentials: true })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, transformOptions: { enableImplicitConversion: true } }))
  const port = Number(process.env.API_PORT ?? 4000)
  await app.listen(port, '0.0.0.0')
  console.log(`WebPilot API listening on http://localhost:${port}/api/v1`)
}
void bootstrap()
