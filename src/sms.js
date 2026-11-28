const provider = (process.env.SMS_PROVIDER || (process.env.NODE_ENV === 'production' ? 'http' : 'console')).toLowerCase();
const developmentConsole = provider === 'console' && process.env.NODE_ENV !== 'production';

async function sendSms(phone, message) {
  if (provider === 'console') {
    if (!developmentConsole) throw new Error('Console SMS provider is not allowed in production.');
    console.log(`[Daily Mart SMS] ${phone}: ${message}`);
    return { development: true };
  }

  if (provider === 'bulksmsbd') {
    const apiKey = process.env.SMS_API_KEY;
    const senderId = process.env.SMS_SENDER_ID;
    if (!apiKey) throw new Error('SMS_API_KEY is required for BulkSMSBD.');
    if (!senderId) throw new Error('SMS_SENDER_ID is required for BulkSMSBD.');

    const payload = new URLSearchParams({
      api_key: apiKey,
      type: 'text',
      number: `880${phone.slice(1)}`,
      senderid: senderId,
      message
    });
    const response = await fetch(process.env.SMS_API_URL || 'https://bulksmsbd.net/api/smsapi', {
      method: 'POST',
      headers: {
        Accept: 'text/plain, application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: payload.toString(),
      signal: AbortSignal.timeout(10000)
    });
    const responseText = (await response.text()).trim();
    if (!response.ok) throw new Error(`BulkSMSBD returned HTTP ${response.status}.`);

    let responseCode = responseText;
    try {
      const data = JSON.parse(responseText);
      if (data && typeof data === 'object') {
        const code = data.response_code ?? data.code ?? data.response;
        if (code !== undefined && code !== null) responseCode = String(code);
      }
    } catch {}
    if (responseCode !== '202') {
      const safeCode = /^\d{3,4}$/.test(responseCode) ? responseCode : 'unknown';
      throw new Error(`BulkSMSBD rejected the SMS request (${safeCode}).`);
    }
    return { development: false };
  }

  if (provider !== 'http') throw new Error(`Unsupported SMS provider: ${provider}`);
  const url = process.env.SMS_API_URL;
  if (!url) throw new Error('SMS_API_URL is required for the HTTP SMS provider.');

  const payload = {
    to: `+880${phone.slice(1)}`,
    text: message,
    sender: process.env.SMS_SENDER_ID || 'DailyMart'
  };
  const headers = { Accept: 'application/json' };
  if (process.env.SMS_API_KEY) headers.Authorization = `Bearer ${process.env.SMS_API_KEY}`;
  let body;
  if (process.env.SMS_API_FORMAT === 'form') {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(payload).toString();
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(payload);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body,
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`SMS provider returned ${response.status}`);
  return { development: false };
}

module.exports = { sendSms, developmentConsole };
