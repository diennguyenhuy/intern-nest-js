import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { WsAdapter } from '@nestjs/platform-ws';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useWebSocketAdapter(new WsAdapter(app));
  app.enableShutdownHooks();

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true
  }));
  
  const config = new DocumentBuilder()
  .setTitle('YooTek IoT API')
  .setDescription('REST API documentation for YooTek IoT')
  .setVersion('1.0')
  .addBearerAuth()
  .build();
  
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  const configService = app.get(ConfigService);
  app.connectMicroservice<MicroserviceOptions>(
    {
      transport: Transport.MQTT,
      options: {
        url: configService.getOrThrow<string>('MQTT_URL'),
        clientId: configService.getOrThrow<string>('MQTT_CLIENT_ID'),
        reconnectPeriod: 1000,
        connectTimeout: 30_000,
      },
    },
    {
      inheritAppConfig: true,
    }
  )

  await app.startAllMicroservices();
  
  await app.listen(configService.getOrThrow<number>('PORT'));
}
await bootstrap();
