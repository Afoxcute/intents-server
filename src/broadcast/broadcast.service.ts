import { Injectable, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';
import { IntentStatus } from '../intents/entities/intent.entity';

@Injectable()
export class BroadcastService implements OnModuleInit {
    private publisher: Redis;
    private subscriber: Redis;

    onModuleInit() {
        this.publisher = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT) || 6379,
            username: process.env.REDIS_USERNAME,
            password: process.env.REDIS_PASSWORD,
        });

        this.subscriber = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT) || 6379,
            username: process.env.REDIS_USERNAME,
            password: process.env.REDIS_PASSWORD,
        });
    }

    async broadcastIntentStatus(intentId: string, status: IntentStatus, data?: any): Promise<void> {
        const message = JSON.stringify({
            intentId,
            status,
            timestamp: Date.now(),
            data,
        });

        await this.publisher.publish('intent:status', message);
        await this.publisher.publish(`intent:${intentId}`, message);
    }

    async broadcastQuoteRequest(intentHash: string, intentData: any): Promise<void> {
        const message = JSON.stringify({
            intentHash,
            intentData,
            timestamp: Date.now(),
        });

        await this.publisher.publish('solver:quote-request', message);
    }

    async subscribeToSolverQuotes(callback: (quote: any) => void): Promise<void> {
        this.subscriber.subscribe('solver:quote-response');

        this.subscriber.on('message', (channel, message) => {
            if (channel === 'solver:quote-response') {
                const quote = JSON.parse(message);
                callback(quote);
            }
        });
    }
}