import { Module } from '@nestjs/common';
import { MqttService } from './mqtt.service.js';
import { MqttController } from './mqtt.controller.js';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { WebsocketModule } from '../websocket/websocket.module.js';

@Module({
  providers: [MqttService],
  controllers: [MqttController],
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'MQTT_PUBLISHER',
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.MQTT,
          options: {
            url: configService.getOrThrow<string>('MQTT_URL'),
            clientId: `${configService.getOrThrow<string>('MQTT_CLIENT_ID')}-publisher`,
            reconnectPeriod: 1000,
            connectTimeout: 30_000,
          }
        })
      }
    ]),
    WebsocketModule,
  ]
})
export class MqttModule {}
