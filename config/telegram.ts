const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set: add it to .env (see .env.example)`);
  }
  return value;
};

export const telegramToken = requireEnv('TELEGRAM_TOKEN');
export const adminId = requireEnv('ADMIN_ID');
