import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Solver } from './entities/solver.entity';
import { Quote } from '../quotes/entities/quote.entity';

@Injectable()
export class SolverReputationService {
  constructor(
    @InjectRepository(Solver)
    private solverRepository: Repository<Solver>,
  ) {}

  async getSolvers(solverIds: string[]): Promise<Solver[]> {
    return this.solverRepository.find({
      where: { id: In(solverIds) },
    });
  }

  async calculateReputationScore(solverId: string): Promise<number> {
    const solver = await this.solverRepository.findOne({ where: { id: solverId } });
    if (!solver) return 0;

    const total = solver.totalIntentsFilled + solver.totalIntentsFailed;
    if (total === 0) return 100;

    const successRate = (solver.totalIntentsFilled / total) * 100;
    const baseScore = successRate;
    const volumeBonus = Math.min(10, Math.log10(parseInt(solver.totalVolume) || 1));
    
    return Math.min(100, baseScore + volumeBonus);
  }

  async selectBestSolver(quotes: Quote[], solvers: Solver[]): Promise<string> {
    const scoredQuotes = quotes.map(quote => {
      const solver = solvers.find(s => s.id === quote.solverId);
      if (!solver || !solver.isActive) return null;

      const netAmount = BigInt(quote.amountOut) - BigInt(quote.gasEstimate);
      const reputationWeight = solver.reputationScore / 100;
      const timeWeight = 1000 / quote.estimatedExecutionTime;
      
      const score = Number(netAmount) * reputationWeight * timeWeight;

      return { quote, score };
    }).filter(Boolean);

    scoredQuotes.sort((a, b) => b!.score - a!.score);
    
    return scoredQuotes[0]?.quote.solverId || quotes[0].solverId;
  }

  async updateSolverStats(solverId: string, success: boolean, volume: string): Promise<void> {
    const solver = await this.solverRepository.findOne({ where: { id: solverId } });
    if (!solver) return;

    if (success) {
      solver.totalIntentsFilled++;
      solver.totalVolume = (BigInt(solver.totalVolume) + BigInt(volume)).toString();
    } else {
      solver.totalIntentsFailed++;
    }

    solver.reputationScore = await this.calculateReputationScore(solverId);
    
    if (solver.reputationScore < 50) {
      solver.isActive = false;
    }

    await this.solverRepository.save(solver);
  }
}