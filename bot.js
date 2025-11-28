const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();


// Вставь сюда свой токен
const token = process.env.TELEGRAM_TOKEN;

const bot = new TelegramBot(token, {polling: true});

// Хранение чисел для каждой сессии (по chatId)
const sessions = {};

// Старт игры
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, `Привет, ${msg.from.first_name}! Давай сыграем в "Угадай число"!\nЯ загадаю число от 1 до 10, а ты попробуй угадать.`);
  startGame(chatId);
});

// Функция начала игры
function startGame(chatId) {
  const number = Math.floor(Math.random() * 10) + 1;
  sessions[chatId] = number;

  bot.sendMessage(chatId, 'Попробуй угадать число:', {
    reply_markup: {
      keyboard: [['1','2','3'], ['4','5','6'], ['7','8','9'], ['10']],
      one_time_keyboard: true,
      resize_keyboard: true
    }
  });
}

// Обработка сообщений
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Игнорируем команду /start
  if(text === '/start') return;

  // Проверяем, есть ли сессия
  if(!sessions[chatId]) {
    bot.sendMessage(chatId, 'Сначала запусти игру командой /start');
    return;
  }

  const guess = parseInt(text);
  const number = sessions[chatId];

  if(isNaN(guess)) {
    bot.sendMessage(chatId, 'Пожалуйста, выбери число с кнопок.');
    return;
  }

  if(guess === number) {
    bot.sendMessage(chatId, `Поздравляю! Ты угадал число ${number} 🎉`);
    delete sessions[chatId]; // Удаляем сессию
  } else if(guess < number) {
    bot.sendMessage(chatId, 'Слишком мало! Попробуй ещё раз.');
  } else {
    bot.sendMessage(chatId, 'Слишком много! Попробуй ещё раз.');
  }
});
