import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Solver } from './entities/solver.entity';
import { SolverReputationService } from './solver-reputation.service';

@Module({
  imports: [TypeOrmModule.forFeature([Solver])],
  providers: [SolverReputationService],
  exports: [SolverReputationService],
})
export class SolversModule {}