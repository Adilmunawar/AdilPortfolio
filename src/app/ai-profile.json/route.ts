import { aiProfile } from '@/content/llms';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(aiProfile());
}
