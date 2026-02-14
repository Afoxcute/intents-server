import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('solvers')
export class Solver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  address: string;

  @Column()
  name: string;

  @Column('int', { array: true })
  supportedChains: number[];

  @Column('decimal', { precision: 5, scale: 2, default: 100 })
  reputationScore: number;

  @Column('int', { default: 0 })
  totalIntentsFilled: number;

  @Column('int', { default: 0 })
  totalIntentsFailed: number;

  @Column('bigint', { default: 0 })
  totalVolume: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}