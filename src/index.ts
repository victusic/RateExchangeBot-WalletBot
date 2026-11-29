import 'dotenv/config';
import { Message } from 'telegraf/typings/core/types/typegram';
import { adminId, telegramToken } from '../config/telegram';
import { startText } from './actions/start';
import { TextController } from './controller/TextController';

import { Telegraf, Context } from 'telegraf';
import schedule from 'node-schedule';
import { closeBrowser } from './helpers/parsePage';
import { runDailyRate, runHoursRate } from './helpers/safeJobs';

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

const bot = new Telegraf(telegramToken);

bot.catch((error, ctx) => {
  console.error(`Error while handling update ${ctx.update.update_id}:`, error);
});

const rebootMessage = async () => {
  await bot.telegram.sendMessage(adminId, `Перезапуск`);
};

rebootMessage().catch((error) =>
  console.error('Failed to send reboot message:', error)
);

schedule.scheduleJob('59 6 * * *', () => runDailyRate(bot));

schedule.scheduleJob('0 4,8,10,12,14,16,18,20,22 * * *', () =>
  runHoursRate(bot)
);

bot.start(async (ctx: Context) => {
  await startText(ctx);
});

bot.on('text', async (ctx: Context) => {
  const userId = ctx.from?.id;
  const message = ctx.message as Message.TextMessage;
  const userText = message.text;
  if (userId && userText) void TextController(ctx, userText, bot);
});

bot.launch().catch((error) => {
  console.error('Bot polling stopped with error:', error);
  process.exit(1);
});

process.once('SIGINT', () => {
  console.log('Received SIGINT. Graceful shutdown...');
  closeBrowser();
  bot.stop('SIGINT');
});

process.once('SIGTERM', () => {
  console.log('Received SIGTERM. Graceful shutdown...');
  closeBrowser();
  bot.stop('SIGTERM');
});
