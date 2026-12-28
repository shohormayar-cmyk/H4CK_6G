// ==========================================
// ১. এখানে শুধু তোমার ওয়েবসাইটের লিংকটি বসাবে:
// ==========================================
const MY_WEBSITE_URL = "https://yourwebsite.com/api/send-code"; 

// তোমার সেভ করা দুটি নম্বর:
const PRESET_NUMBERS = [
  '01618698589',
  '01792554526'
];

module.exports = async (req, res) => {
  const body = req.body;
  const botToken = process.env.BOT_TOKEN;

  // যখন বটে বাটনে চাপ পড়বে
  if (body.callback_query) {
    const chatId = body.callback_query.message.chat.id;
    const phone = body.callback_query.data; // যে নম্বরে চাপ দেওয়া হয়েছে

    let statusText = '';

    try {
      // সরাসরি তোমার ওয়েবসাইটের লিংকে নম্বর পাঠিয়ে দেওয়া হচ্ছে
      const response = await fetch(MY_WEBSITE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone })
      });

      if (response.ok) {
        statusText = `✅ <b>Send Code সফল হয়েছে!</b>\n` +
                     `📱 <b>নম্বর:</b> <code>${phone}</code>\n` +
                     `তোমার ওয়েবসাইট থেকে কোড সিমে পাঠিয়ে দেওয়া হয়েছে। ফোনের SMS চেক করো!`;
      } else {
        statusText = `⚠️ ওয়েবসাইট থেকে এরর এসেছে (Status: ${response.status})`;
      }
    } catch (error) {
      statusText = `❌ ওয়েবসাইটে রিকোয়েস্ট পাঠানো যায়নি: ${error.message}`;
    }

    // টেলিগ্রামে রিপ্লাই পাঠানো
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: statusText,
        parse_mode: 'HTML'
      })
    });

    return res.status(200).json({ ok: true });
  }

  // /start মেনু
  if (body.message && body.message.text === '/start') {
    const chatId = body.message.chat.id;
    const keyboard = {
      inline_keyboard: [
        [{ text: `📲 ${PRESET_NUMBERS[0]} এ কোড পাঠান`, callback_data: PRESET_NUMBERS[0] }],
        [{ text: `📲 ${PRESET_NUMBERS[1]} এ কোড পাঠান`, callback_data: PRESET_NUMBERS[1] }]
      ]
    };

    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: '👋 <b>কোন নম্বরে Send Code করতে চাও? বাটন চাপো:</b>',
        parse_mode: 'HTML',
        reply_markup: keyboard
      })
    });

    return res.status(200).json({ ok: true });
  }

  return res.status(200).json({ ok: true });
};
