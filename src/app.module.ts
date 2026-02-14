import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntentsModule } from './intents/intents.module';
import { SolversModule } from './solvers/solvers.module';
import { QuotesModule } from './quotes/quotes.module';
import { BroadcastModule } from './broadcast/broadcast.module';
import { FraudPreventionService } from './common/fraud-prevention.service';
import { SignatureValidationService } from './common/signature-validation.service';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 5432,
            username: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            database: process.env.DB_NAME || 'lifi_intents',
            autoLoadEntities: true,
            synchronize: process.env.NODE_ENV !== 'production',
            ssl: process.env.DB_HOST ? {
                rejectUnauthorized: false,
            } : false,
        }),
        IntentsModule,
        SolversModule,
        QuotesModule,
        BroadcastModule,
    ],
})
export class AppModule { }