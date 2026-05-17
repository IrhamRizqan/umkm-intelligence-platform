import { Injectable, BadGatewayException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AiService {
  private models = ['google/owl-alpha', 'nvidia/llama-3.1-nemotron-70b-instruct', 'zhipu/glm-4.5-air'];

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private httpService: HttpService,
  ) {}

  async consult(businessId: string, userId: string, message: string) {
    const apiKey = this.configService.get('OPENROUTER_API_KEY');
    if (!apiKey) throw new Error('OpenRouter API key not configured');

    let lastError: unknown;
    for (const model of this.models) {
      try {
        const response = await firstValueFrom(
          this.httpService.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
              model,
              messages: [{ role: 'user', content: message }],
              max_tokens: 500,
            },
            {
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              timeout: 30000,
            },
          ),
        );

        const aiResponse = response.data.choices[0].message.content;
        const tokensUsed = response.data.usage?.total_tokens || 0;

        await this.prisma.aiConversation.create({
          data: { business_id: businessId, user_id: userId, message, response: aiResponse, tokens_used: tokensUsed },
        });

        await this.prisma.aiUsageLog.create({
          data: {
            user_id: userId,
            model_name: model,
            tokens_input: response.data.usage?.prompt_tokens || 0,
            tokens_output: response.data.usage?.completion_tokens || 0,
            estimated_cost: this.estimateCost(tokensUsed),
          },
        });

        return { response: aiResponse, model, tokensUsed };
      } catch (error) {
        lastError = error;
      }
    }

    return { response: 'System is currently busy. Please try again later.', model: 'fallback', tokensUsed: 0 };
  }

  async explainForecast(
    forecast: { predicted_quantity: number; confidence_score: number; trend: string; business_id: string },
    product: { product_name: string }
  ) {
    const prompt = `Explain this forecast in simple terms for a UMKM owner:
Product: ${product.product_name}
Predicted Quantity: ${forecast.predicted_quantity}
Confidence: ${forecast.confidence_score}%
Trend: ${forecast.trend || 'stable'}
Provide actionable business insights.`;

    return this.consult(forecast.business_id, forecast.business_id, prompt);
  }

  private estimateCost(tokens: number) {
    return (tokens / 1000) * 0.002;
  }

  async getUsageLogs(userId?: string) {
    const where = userId ? { user_id: userId } : {};
    return this.prisma.aiUsageLog.findMany({ where, include: { user: true }, orderBy: { created_at: 'desc' } });
  }

  async getConversations(businessId: string) {
    return this.prisma.aiConversation.findMany({
      where: { business_id: businessId },
      include: { user: true },
      orderBy: { created_at: 'desc' },
    });
  }
}
