import { Injectable } from '@nestjs/common';
import { ethers } from 'ethers';
import { SubmitIntentDto } from '../intents/dto/submit-intent.dto';

@Injectable()
export class SignatureValidationService {
  private readonly DOMAIN = {
    name: 'LI.FI Intent Order',
    version: '1',
    chainId: 1,
  };

  private readonly INTENT_TYPE = {
    Intent: [
      { name: 'userAddress', type: 'address' },
      { name: 'fromChainId', type: 'uint256' },
      { name: 'toChainId', type: 'uint256' },
      { name: 'fromToken', type: 'address' },
      { name: 'toToken', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'minAmountOut', type: 'uint256' },
      { name: 'deadline', type: 'uint256' },
      { name: 'nonce', type: 'uint256' },
    ],
  };

  async validateSignature(intentData: SubmitIntentDto): Promise<boolean> {
    try {
      const domain = this.DOMAIN;
      const types = this.INTENT_TYPE;
      const value = {
        userAddress: intentData.userAddress,
        fromChainId: intentData.fromChainId,
        toChainId: intentData.toChainId,
        fromToken: intentData.fromToken,
        toToken: intentData.toToken,
        amount: intentData.amount,
        minAmountOut: intentData.minAmountOut,
        deadline: intentData.deadline,
        nonce: intentData.nonce,
      };

      const recoveredAddress = ethers.verifyTypedData(
        domain,
        types,
        value,
        intentData.signature
      );

      return recoveredAddress.toLowerCase() === intentData.userAddress.toLowerCase();
    } catch (error) {
      return false;
    }
  }

  generateIntentHash(intentData: SubmitIntentDto): string {
    const encoder = ethers.AbiCoder.defaultAbiCoder();
    const encoded = encoder.encode(
      ['address', 'uint256', 'uint256', 'address', 'address', 'uint256', 'uint256', 'uint256', 'uint256'],
      [
        intentData.userAddress,
        intentData.fromChainId,
        intentData.toChainId,
        intentData.fromToken,
        intentData.toToken,
        intentData.amount,
        intentData.minAmountOut,
        intentData.deadline,
        intentData.nonce,
      ]
    );
    return ethers.keccak256(encoded);
  }
}