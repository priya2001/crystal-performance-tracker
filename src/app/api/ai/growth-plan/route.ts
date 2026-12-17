import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, isAIConfigured } from '@/lib/ai';
import { GrowthPlanResult, Review } from '@/types';

interface GrowthRequestBody {
  employeeName: string;
  employeeTitle: string;
  reviews: Review[];
}

export async function POST(req: NextRequest) {
  try {
    if (!isAIConfigured()) {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is missing. Add your free Google AI Studio key in .env.local to generate your AI Growth Plan.',
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as GrowthRequestBody;
    const { employeeName, employeeTitle, reviews } = body;

    if (!reviews || reviews.length === 0) {
      return NextResponse.json(
        { error: 'At least one monthly review is required to generate a growth plan.' },
        { status: 400 }
      );
    }

    const ordered = [...reviews].sort((a, b) =>
      a.review_month.localeCompare(b.review_month)
    );

    const historyText = ordered
      .map(
        (r) =>
          `Month ${r.review_month} | Output Quality: ${r.output_quality}/5, Attendance: ${r.attendance}/5, Teamwork: ${r.teamwork}/5 | Comment: "${r.comment}"`
      )
      .join('\n');

    const systemInstruction = `You are a supportive career growth coach analyzing an employee's monthly check-in history.
Ground every insight strictly in the provided scores and manager comments. Do not invent facts or events.
Identify score trajectories across months, summarize strengths, highlight any slipping or lower dimension, and propose exactly 3 practical 30-day action steps.`;

    const prompt = `Employee: ${employeeName} (${employeeTitle})
Monthly Check-in History (oldest to newest):
${historyText}`;

    const schema = {
      type: 'object',
      properties: {
        trajectory_headline: {
          type: 'string',
          description: 'Short 5-8 word headline capturing overall performance trend.',
        },
        summary: {
          type: 'string',
          description: '2-3 sentence summary of multi-month score trends and feedback themes.',
        },
        strengths: {
          type: 'array',
          items: { type: 'string' },
          description: '2-3 specific strengths observed in the reviews.',
        },
        watch_area: {
          type: 'string',
          description: 'The main area or dimension needing attention based on scores/comments.',
        },
        action_steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              detail: { type: 'string' },
              target_dimension: {
                type: 'string',
                enum: ['Output Quality', 'Attendance', 'Teamwork', 'Overall'],
              },
            },
            required: ['title', 'detail', 'target_dimension'],
          },
          description: 'Exactly 3 concrete, realistic 30-day action steps.',
        },
      },
      required: [
        'trajectory_headline',
        'summary',
        'strengths',
        'watch_area',
        'action_steps',
      ],
    };

    const result = await generateStructuredJSON<GrowthPlanResult>(
      systemInstruction,
      prompt,
      schema
    );

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate growth plan.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
