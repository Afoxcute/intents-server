import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { IntentsService } from './intents.service';
import { SubmitIntentDto } from './dto/submit-intent.dto';

@ApiTags('intents')
@Controller('intents')
export class IntentsController {
    constructor(private readonly intentsService: IntentsService) { }

    @Post()
    @ApiOperation({
        summary: 'Submit a new intent order',
        description: 'Submit a signed cross-chain intent order for solver execution',
    })
    @ApiBody({ type: SubmitIntentDto })
    @ApiResponse({
        status: 201,
        description: 'Intent successfully submitted',
        schema: {
            example: {
                success: true,
                intentId: '123e4567-e89b-12d3-a456-426614174000',
                intentHash: '0xabcdef...',
                status: 'VALIDATED',
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Invalid signature or intent data' })
    async submitIntent(@Body() dto: SubmitIntentDto) {
        const intent = await this.intentsService.submitIntent(dto);
        return {
            success: true,
            intentId: intent.id,
            intentHash: intent.intentHash,
            status: intent.status,
        };
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get intent status',
        description: 'Retrieve the current status and details of an intent by ID',
    })
    @ApiParam({ name: 'id', description: 'Intent UUID' })
    @ApiResponse({
        status: 200,
        description: 'Intent details retrieved successfully',
    })
    @ApiResponse({ status: 404, description: 'Intent not found' })
    async getIntent(@Param('id') id: string) {
        const intent = await this.intentsService.getIntentStatus(id);
        return {
            success: true,
            intent,
        };
    }

    @Get('user/:address')
    @ApiOperation({
        summary: 'Get user intents',
        description: 'Retrieve all intents for a specific user address (last 50)',
    })
    @ApiParam({ name: 'address', description: 'User wallet address' })
    @ApiResponse({
        status: 200,
        description: 'User intents retrieved successfully',
    })
    async getUserIntents(@Param('address') address: string) {
        const intents = await this.intentsService.listUserIntents(address);
        return {
            success: true,
            intents,
        };
    }

    @Post(':id/select-quote')
    @ApiOperation({
        summary: 'Select best quote for intent',
        description: 'Automatically select the best solver quote and begin intent execution',
    })
    @ApiParam({ name: 'id', description: 'Intent UUID' })
    @ApiResponse({
        status: 200,
        description: 'Best quote selected, intent now executing',
    })
    @ApiResponse({ status: 404, description: 'Intent not found' })
    @ApiResponse({ status: 400, description: 'No quotes available' })
    async selectQuote(@Param('id') id: string) {
        await this.intentsService.selectBestQuote(id);
        return {
            success: true,
            message: 'Best quote selected, intent executing',
        };
    }
}