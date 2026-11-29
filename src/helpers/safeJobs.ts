import { Update } from 'telegraf/typings/core/types/typegram';
import { Context, Telegraf } from 'telegraf';
import { adminId } from '../../config/telegram';
import { getDailyRate } from '../actions/getDailyRate';
import { getHoursRate } from '../actions/getHoursRate';

export const runDailyRate = async (bot: Telegraf<Context<Update>>) => {
  try {
    await getDailyRate(bot);
  } catch (error) {
    console.error('Daily rate failed:', error);
    await bot.telegram
      .sendMessage(adminId, 'Утренняя сводка: не удалось получить курсы')
      .catch((sendError) =>
        console.error('Failed to notify admin about daily rate:', sendError)
      );
  }
};

export const runHoursRate = async (bot: Telegraf<Context<Update>>) => {
  try {
    await getHoursRate(bot);
  } catch (error) {
    console.error('Hours rate failed:', error);
  }
};
