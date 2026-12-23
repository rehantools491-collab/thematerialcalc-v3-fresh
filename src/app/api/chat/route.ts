// Chatbot endpoint. Runs as a Vercel Function; all logic lives in src/lib/chat/handler.ts.
import { handleChat } from '../../../lib/chat/handler.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function POST(request: Request): Promise<Response> {
  return handleChat(request);
}

export async function GET(request: Request): Promise<Response> {
  return handleChat(request); // allowance status (counts nothing), or 404 when the chatbot is off
}
