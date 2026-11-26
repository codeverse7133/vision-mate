import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);

  app.use(helmet());
  app.enableCors({
    origin: (
      config.get<string>("CORS_ORIGINS") ?? "http://localhost:3001"
    ).split(","),
    credentials: true,
  });
  app.setGlobalPrefix(config.get<string>("API_PREFIX", "api/v1"));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = config.get<number>("API_PORT", 8000);
  await app.listen(port, "0.0.0.0");
}
void bootstrap();
