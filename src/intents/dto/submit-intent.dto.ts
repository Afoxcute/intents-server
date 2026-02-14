import { IsString, IsNumber, IsNotEmpty, Matches, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitIntentDto {
    @ApiProperty({
        description: 'User wallet address',
        example: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    })
    @IsString()
    @Matches(/^0x[a-fA-F0-9]{40}$/)
    userAddress: string;

    @ApiProperty({
        description: 'Source chain ID',
        example: 1,
    })
    @IsNumber()
    fromChainId: number;

    @ApiProperty({
        description: 'Destination chain ID',
        example: 137,
    })
    @IsNumber()
    toChainId: number;

    @ApiProperty({
        description: 'Source token address',
        example: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    })
    @IsString()
    @Matches(/^0x[a-fA-F0-9]{40}$/)
    fromToken: string;

    @ApiProperty({
        description: 'Destination token address',
        example: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    })
    @IsString()
    @Matches(/^0x[a-fA-F0-9]{40}$/)
    toToken: string;

    @ApiProperty({
        description: 'Amount to swap (in wei)',
        example: '1000000000000000000',
    })
    @IsString()
    amount: string;

    @ApiProperty({
        description: 'Minimum amount out (in wei)',
        example: '950000000000000000',
    })
    @IsString()
    minAmountOut: string;

    @ApiProperty({
        description: 'Unix timestamp deadline for intent execution',
        example: '1706889600',
    })
    @IsString()
    deadline: string;

    @ApiProperty({
        description: 'Unique nonce to prevent replay attacks',
        example: '1',
    })
    @IsString()
    nonce: string;

    @ApiProperty({
        description: 'EIP-712 signature of the intent',
        example: '0x1234567890abcdef...',
    })
    @IsString()
    @IsNotEmpty()
    signature: string;
}