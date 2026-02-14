import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Intent, IntentStatus } from './entities/intent.entity';
import { Quote } from '../quotes/entities/quote.entity';
import { SubmitIntentDto } from './dto/submit-intent.dto';
import { SignatureValidationService } from '../common/signature-validation.service';
import { FraudPreventionService } from '../common/fraud-prevention.service';
import { SolverReputationService } from '../solvers/solver-reputation.service';
import { BroadcastService } from '../broadcast/broadcast.service';

@Injectable()
export class IntentsService {
  constructor(
    @InjectRepository(Intent)
    private intentRepository: Repository<Intent>,
    @InjectRepository(Quote)
    private quoteRepository: Repository<Quote>,
    private signatureValidation: SignatureValidationService,
    private fraudPrevention: FraudPreventionService,
    private solverReputation: SolverReputationService,
    private broadcast: BroadcastService,
  ) {}

  async submitIntent(dto: SubmitIntentDto): Promise<Intent> {
    const isValidSignature = await this.signatureValidation.validateSignature(dto);
    if (!isValidSignature) {
      throw new BadRequestException('Invalid signature');
    }

    await this.fraudPrevention.validateIntent(dto);

    const intentHash = this.signatureValidation.generateIntentHash(dto);

    const intent = this.intentRepository.create({
      intentHash,
      userAddress: dto.userAddress.toLowerCase(),
      fromChainId: dto.fromChainId,
      toChainId: dto.toChainId,
      fromToken: dto.fromToken.toLowerCase(),
      toToken: dto.toToken.toLowerCase(),
      amount: dto.amount,
      minAmountOut: dto.minAmountOut,
      deadline: dto.deadline,
      nonce: dto.nonce,
      signature: dto.signature,
      status: IntentStatus.VALIDATED,
    });

    await this.intentRepository.save(intent);
    await this.broadcast.broadcastQuoteRequest(intentHash, dto);
    await this.broadcast.broadcastIntentStatus(intent.id, IntentStatus.VALIDATED);

    return intent;
  }

  async submitQuote(intentId: string, solverId: string, quoteData: any): Promise<Quote> {
    const intent = await this.intentRepository.findOne({ where: { id: intentId } });
    if (!intent) {
      throw new NotFoundException('Intent not found');
    }

    const quote = this.quoteRepository.create({
      intentId,
      solverId,
      amountOut: quoteData.amountOut,
      gasEstimate: quoteData.gasEstimate,
      priceImpact: quoteData.priceImpact,
      estimatedExecutionTime: quoteData.estimatedExecutionTime,
      expiresAt: quoteData.expiresAt,
    });

    await this.quoteRepository.save(quote);

    if (intent.status === IntentStatus.VALIDATED) {
      intent.status = IntentStatus.QUOTED;
      await this.intentRepository.save(intent);
      await this.broadcast.broadcastIntentStatus(intent.id, IntentStatus.QUOTED);
    }

    return quote;
  }

  async selectBestQuote(intentId: string): Promise<void> {
    const intent = await this.intentRepository.findOne({ where: { id: intentId } });
    if (!intent) {
      throw new NotFoundException('Intent not found');
    }

    const quotes = await this.quoteRepository.find({ where: { intentId } });
    if (quotes.length === 0) {
      throw new BadRequestException('No quotes available');
    }

    const solverIds = [...new Set(quotes.map(q => q.solverId))];
    const solvers = await this.solverReputation.getSolvers(solverIds);

    const bestSolverId = await this.solverReputation.selectBestSolver(quotes, solvers);

    await this.quoteRepository.update(
      { intentId, solverId: bestSolverId },
      { isSelected: true }
    );

    intent.selectedSolverId = bestSolverId;
    intent.status = IntentStatus.EXECUTING;
    await this.intentRepository.save(intent);

    await this.broadcast.broadcastIntentStatus(intent.id, IntentStatus.EXECUTING, {
      selectedSolverId: bestSolverId,
    });
  }

  async getIntentStatus(intentId: string): Promise<Intent> {
    const intent = await this.intentRepository.findOne({ where: { id: intentId } });
    if (!intent) {
      throw new NotFoundException('Intent not found');
    }
    return intent;
  }

  async listUserIntents(userAddress: string): Promise<Intent[]> {
    return this.intentRepository.find({
      where: { userAddress: userAddress.toLowerCase() },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }
}