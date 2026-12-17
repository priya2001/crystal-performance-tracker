import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, isAIConfigured } from '@/lib/ai';
import { Review, TeamPulseResult } from '@/types';

interface TeamPulseRequestBody {
  reviewMonth: string;
  reviews: Review[];
  pendingCount: number;
}

export async function POST(req: NextRequest) {
  try {
    if (!isAIConfigured()) {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is missing. Add your free Google AI Studio key in .env.local to run AI Team Pulse.',
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as TeamPulseRequestBody;
    const { reviewMonth, reviews, pendingCount } = body;

    if (!reviews || reviews.length === 0) {
      return NextResponse.json(
        { error: 'Submit at least one review before running Team Pulse.' },
        { status: 400 }
      );
    }

    const reviewText = reviews
      .map(
        (r) =>
          `${r.employee_name} (${r.review_month}): Output=${r.output_quality}, Attendance=${r.attendance}, Teamwork=${r.teamwork} | "${r.comment}"`
      )
      .join('\n');

    const systemInstruction = `You are a people-operations analyst helping a manager prepare for monthly 1-on-1s across a 20-person team.
Analyze only the provided reviews. Identify the strongest team dimension, the dimension needing most attention, and up to 3 priority employees who would benefit most from a supportive 1-on-1 check-in (e.g., dips, scores <= 3, or specific friction noted in comments). Keep talking points constructive and empathetic.`;

    const prompt = `Focus Month: ${reviewMonth}
Pending reviews for ${reviewMonth}: ${pendingCount}
Recent & Current Reviews:
${reviewText}`;

    const schema = {
      type: 'object',
      properties: {
        pulse_headline: { type: 'string' },
        team_summary: { type: 'string' },
        strongest_dimension: { type: 'string' },
        attention_dimension: { type: 'string' },
        priority_checkins: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              employee_name: { type: 'string' },
              reason: { type: 'string' },
              talking_point: { type: 'string' },
            },
            required: ['employee_name', 'reason', 'talking_point'],
          },
        },
      },
      required: [
        'pulse_headline',
        'team_summary',
        'strongest_dimension',
        'attention_dimension',
        'priority_checkins',
      ],
    };

    const result = await generateStructuredJSON<TeamPulseResult>(
      systemInstruction,
      prompt,
      schema
    );

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate team pulse.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
