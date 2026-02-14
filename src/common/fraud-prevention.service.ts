import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Intent } from '../intents/entities/intent.entity';
import { SubmitIntentDto } from '../intents/dto/submit-intent.dto';

@Injectable()
export class FraudPreventionService {
  constructor(
    @InjectRepository(Intent)
    private intentRepository: Repository<Intent>,
  ) {}

  async validateIntent(intentData: SubmitIntentDto): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const deadline = parseInt(intentData.deadline);
    
    if (deadline < now) {
      throw new BadRequestException('Intent deadline has passed');
    }

    const maxDeadline = now + 3600;
    if (deadline > maxDeadline) {
      throw new BadRequestException('Intent deadline too far in future');
    }

    const existingIntent = await this.intentRepository.findOne({
      where: {
        userAddress: intentData.userAddress.toLowerCase(),
        nonce: intentData.nonce,
      },
    });

    if (existingIntent) {
      throw new BadRequestException('Nonce already used - replay attack detected');
    }

    const amount = BigInt(intentData.amount);
    if (amount <= 0n) {
      throw new BadRequestException('Amount must be positive');
    }
  }
}