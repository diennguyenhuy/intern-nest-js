import { Inject, Injectable, Logger } from '@nestjs/common';
import { LedCommandDTO } from './mqtt.dto.js';
import { ClientProxy } from '@nestjs/microservices';
import { TelemetryGateway } from '../websocket/telemetry.gateway.js';

@Injectable()
export class MqttService {
    private readonly logger = new Logger(MqttService.name);

    constructor(
        @Inject('MQTT_PUBLISHER') private readonly mqttClient: ClientProxy,
        private readonly telemetryGateway: TelemetryGateway,
    ) {}

    handleTelemetry(payload: unknown): void {
        this.logger.log('Received sensor telemetry:');
        this.logger.debug(JSON.stringify(payload, null, 2));
        this.telemetryGateway.broadcastTelemetry(payload);
    }

    async publishLedCommand(gardenId: string, command: LedCommandDTO): Promise<void> {
        const topic = `yootek/intern-dien/gardens/${gardenId}/commands/led`;
        await new Promise<void>((resolve, reject) => {
            this.mqttClient.emit(topic, command).subscribe({
                error: (error: Error) => {
                    this.logger.error(`Failed to publish MQTT message: ${error.message}`);
                    reject(error);
                },
                complete: () => {
                    this.logger.log(`Published LED command to topic: ${topic}`);
                    resolve();
                }
            });
        });
    }
}
