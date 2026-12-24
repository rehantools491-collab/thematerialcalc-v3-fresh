// Runs in the browser before the app starts (Next.js 15.3+).
// Vercel BotID (free Basic mode) protects the chatbot endpoint from scripts and bots: it adds
// invisible check headers to the chat request, and the server verifies them (src/app/api/chat/route.ts).
// Only built in when the chatbot is on; with NEXT_PUBLIC_CHAT_ENABLED unset this file does nothing
// and no BotID code is shipped.
if (process.env.NEXT_PUBLIC_CHAT_ENABLED === 'true') {
  void import('botid/client/core').then(({ initBotId }) => {
    initBotId({
      protect: [
        { path: '/api/chat/', method: 'POST' },
        { path: '/api/chat', method: 'POST' },
      ],
    });
  });
}
