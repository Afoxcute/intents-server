import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('quotes')
@Index(['intentId', 'solverId'])
export class Quote {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  intentId: string;

  @Column()
  solverId: string;

  @Column('bigint')
  amountOut: string;

  @Column('bigint')
  gasEstimate: string;

  @Column('decimal', { precision: 10, scale: 6 })
  priceImpact: number;

  @Column('int')
  estimatedExecutionTime: number;

  @Column('bigint')
  expiresAt: string;

  @Column({ default: false })
  isSelected: boolean;

  @CreateDateColumn()
  createdAt: Date;
}