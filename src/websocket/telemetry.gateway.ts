import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { WebSocket, WebSocketServer as WsServer } from 'ws';

@WebSocketGateway({
    path: '/ws',
})
export class TelemetryGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    private server!: WsServer;

    handleConnection(client: WebSocket): void {
        console.log('WebSocket client connected');

        client.send(JSON.stringify({
            event: 'connected',
            data: {
                message: 'Connected to NestJS WebSocket Gateway',
            },
        }));
    }
    handleDisconnect(client: WebSocket): void {
        console.log('WebSocket client disconnected');
    }

    broadcastTelemetry(payload: unknown): void {
        const message = JSON.stringify({
            event: 'telemetry',
            data: payload,
        });

        for (const client of this.server.clients) {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        }
    }

}