import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { MqttService } from './mqtt.service.js';
import { Ctx, MessagePattern, MqttContext, Payload } from '@nestjs/microservices';
import { LedCommandDTO } from './mqtt.dto.js';

@Controller('mqtt')
export class MqttController {
    constructor(private readonly mqttService: MqttService) {}

    @MessagePattern('yootek/intern-dien/gardens/1/telemetry')
    handleTelemetry(@Payload() payload: unknown, @Ctx() context: MqttContext): void {
        console.log('Topic:', context.getTopic());
        this.mqttService.handleTelemetry(payload);
    }

    @Post('gardens/:gardenId/led')
    async publishLedCommand(
        @Param('gardenId', ParseIntPipe) gardenId: number,
        @Body() command: LedCommandDTO,
    ): Promise<{ message: string }> {
        await this.mqttService.publishLedCommand(gardenId.toString(), command);
        return {
            message: 'LED command published successfully',
        };
    }
}
