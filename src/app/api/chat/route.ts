// Chatbot endpoint. Runs as a Vercel Function; all logic lives in src/lib/chat/handler.ts.
import { checkBotId } from 'botid/server';
import { handleChat } from '../../../lib/chat/handler.ts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// Vercel BotID (Basic, free): true when the chat request did not come from a real browser session.
const isBot = async () => (await checkBotId()).isBot;

export async function POST(request: Request): Promise<Response> {
  return handleChat(request, { isBot });
}

export async function GET(request: Request): Promise<Response> {
  return handleChat(request); // allowance status (counts nothing), or 404 when the chatbot is off
}
