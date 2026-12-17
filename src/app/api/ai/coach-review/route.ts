import { NextRequest, NextResponse } from 'next/server';
import { generateStructuredJSON, isAIConfigured } from '@/lib/ai';
import { ReviewCoachResult } from '@/types';

interface CoachRequestBody {
  employeeName: string;
  employeeTitle: string;
  reviewMonth: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  draftComment: string;
}

export async function POST(req: NextRequest) {
  try {
    if (!isAIConfigured()) {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is missing. Add your free Google AI Studio key in .env.local to use the AI Review Coach.',
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as CoachRequestBody;
    const {
      employeeName,
      employeeTitle,
      reviewMonth,
      outputQuality,
      attendance,
      teamwork,
      draftComment,
    } = body;

    if (!employeeName || !draftComment?.trim()) {
      return NextResponse.json(
        { error: 'Please select an employee and write brief notes or a draft comment first.' },
        { status: 400 }
      );
    }

    const systemInstruction = `You are an expert HR & engineering people-ops coach helping a manager write fair, clear, and actionable monthly performance check-in feedback.
Rules:
1. Check whether the numerical scores (1-5 across Output Quality, Attendance, Teamwork) align with the manager's draft comment tone and substance.
   - Flag "mismatch" if any score <= 2 is paired with purely glowing praise or vice versa (score >= 4 paired with harsh criticism without explanation).
   - Flag "mild_mismatch" if the draft is overly vague (< 10 words) or ignores a noticeably lower dimension.
   - Otherwise mark "aligned".
2. Rewrite the draft comment into 2-4 crisp, specific, constructive sentences (Situation-Behavior-Impact style). Preserve all factual details from the manager's notes; NEVER invent projects, metrics, or incidents the manager didn't mention.
3. Provide one concrete next-month focus area.`;

    const prompt = `Employee: ${employeeName} (${employeeTitle})
Month: ${reviewMonth}
Scores (1-5):
- Output Quality: ${outputQuality}/5
- Attendance: ${attendance}/5
- Teamwork: ${teamwork}/5

Manager's draft notes:
"""
${draftComment.trim()}
"""`;

    const schema = {
      type: 'object',
      properties: {
        aligned: { type: 'boolean' },
        alignment_status: {
          type: 'string',
          enum: ['aligned', 'mild_mismatch', 'mismatch'],
        },
        alignment_note: {
          type: 'string',
          description: '1 concise sentence explaining whether scores match the comment.',
        },
        polished_comment: {
          type: 'string',
          description: 'Constructive, clear 2-4 sentence review comment grounded strictly in the manager notes.',
        },
        suggested_focus: {
          type: 'string',
          description: '1 actionable next-month goal for the employee.',
        },
      },
      required: [
        'aligned',
        'alignment_status',
        'alignment_note',
        'polished_comment',
        'suggested_focus',
      ],
    };

    const result = await generateStructuredJSON<ReviewCoachResult>(
      systemInstruction,
      prompt,
      schema
    );

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to coach review.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
