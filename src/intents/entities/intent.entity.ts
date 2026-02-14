import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum IntentStatus {
  PENDING = 'PENDING',
  VALIDATED = 'VALIDATED',
  QUOTED = 'QUOTED',
  EXECUTING = 'EXECUTING',
  SETTLED = 'SETTLED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

@Entity('intents')
@Index(['userAddress', 'status'])
@Index(['intentHash'])
@Index(['deadline'])
export class Intent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  intentHash: string;

  @Column()
  userAddress: string;

  @Column()
  fromChainId: number;

  @Column()
  toChainId: number;

  @Column()
  fromToken: string;

  @Column()
  toToken: string;

  @Column('bigint')
  amount: string;

  @Column('bigint')
  minAmountOut: string;

  @Column('bigint')
  deadline: string;

  @Column('bigint')
  nonce: string;

  @Column('text')
  signature: string;

  @Column({
    type: 'enum',
    enum: IntentStatus,
    default: IntentStatus.PENDING,
  })
  status: IntentStatus;

  @Column({ nullable: true })
  selectedSolverId?: string;

  @Column('jsonb', { nullable: true })
  executionData?: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}