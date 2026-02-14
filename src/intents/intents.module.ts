import { Module, HttpCode } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntentsController } from './intents.controller';
import { IntentsService } from './intents.service';
import { Intent } from './entities/intent.entity';
import { Quote } from '../quotes/entities/quote.entity';
import { SignatureValidationService } from '../common/signature-validation.service';
import { FraudPreventionService } from '../common/fraud-prevention.service';
import { SolversModule } from '../solvers/solvers.module';
import { BroadcastModule } from '../broadcast/broadcast.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Intent, Quote]),
    SolversModule,
    BroadcastModule,
  ],
  controllers: [IntentsController],
  providers: [
    IntentsService,
    SignatureValidationService,
    FraudPreventionService,
  ],
  exports: [IntentsService],
})
export class IntentsModule {}