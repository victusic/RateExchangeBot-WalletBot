import { Update } from 'telegraf/typings/core/types/typegram';
import { adminId } from '../../config/telegram';
import { getBahtRate } from '../actions/getBahtRate';
import { getDollarRate } from '../actions/getDollarRate';
import { getEuroRate } from '../actions/getEuroRate';
import { getPoundRate } from '../actions/getPoundRate';
import { getRubRate } from '../actions/getRubRate';
import { getTengeRate } from '../actions/getTengeRate';
import { runDailyRate, runHoursRate } from '../helpers/safeJobs';
import { Context, Telegraf } from 'telegraf';

const isAdmin = (ctx: Context) => String(ctx.from?.id) === String(adminId);

const replyWithRate = async (
  ctx: Context,
  button: string,
  action: (ctx: Context) => Promise<void>
) => {
  try {
    await action(ctx);
  } catch (error) {
    console.error(`Rate request "${button}" failed:`, error);
    await ctx
      .reply('Не удалось получить курс, попробуйте позже')
      .catch((replyError) =>
        console.error('Failed to send error reply:', replyError)
      );
  }
};

export const TextController = async (
  ctx: Context,
  userText: string,
  bot: Telegraf<Context<Update>>
) => {
  switch (userText) {
    case '₸':
      await replyWithRate(ctx, userText, getTengeRate);
      break;
    case '₽':
      await replyWithRate(ctx, userText, getRubRate);
      break;
    case '$':
      await replyWithRate(ctx, userText, getDollarRate);
      break;
    case '€':
      await replyWithRate(ctx, userText, getEuroRate);
      break;
    case '£':
      await replyWithRate(ctx, userText, getPoundRate);
      break;
    case '฿':
      await replyWithRate(ctx, userText, getBahtRate);
      break;
    case 'daily':
      if (isAdmin(ctx)) await runDailyRate(bot);
      break;
    case 'hours':
      if (isAdmin(ctx)) await runHoursRate(bot);
      break;
    default:
      break;
  }
};
