// Verify Telegram's signed Mini App launch data before it is used to identify an account.
const crypto = require('crypto');

function telegramUser(initData, botToken, now = Date.now()) {
  if (typeof initData !== 'string' || !initData || initData.length > 8192 || !botToken) return null;
  const params = new URLSearchParams(initData), keys = [...params.keys()];
  if (new Set(keys).size !== keys.length) return null;
  const hash = params.get('hash'), authDate = params.get('auth_date');
  if (!/^[0-9a-f]{64}$/i.test(hash || '') || !/^[0-9]{10,11}$/.test(authDate || '')) return null;
  const age = Math.floor(now / 1000) - Number(authDate);
  if (age < -60 || age > 600) return null;
  const check = keys.filter(k => k !== 'hash').sort().map(k => `${k}=${params.get(k)}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const digest = crypto.createHmac('sha256', secret).update(check).digest();
  if (!crypto.timingSafeEqual(digest, Buffer.from(hash, 'hex'))) return null;
  try {
    const user = JSON.parse(params.get('user') || '');
    if (!Number.isSafeInteger(user.id) || user.id <= 0 || user.is_bot) return null;
    return user.id;
  } catch { return null; }
}

module.exports = { telegramUser };
