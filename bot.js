const { Telegraf, Markup } = require('telegraf');

// --- إعداداتك الأساسية ---
const BOT_TOKEN = '7913244396:AAErizZps6uwZ3yNPxCZzXHEknewpXN41Ik';
const ADMIN_ID = 123456789; // ❗ ضَع الـ ID الخاص بك هنا (الأرقام فقط)
const CHANNEL_ID = '@appnixo';
const MY_TEMPLATE_URL = "رابط_موقعك_على_جيت_هاب_هنا"; // رابط الـ HTML الذي رفعته

const bot = new Telegraf(BOT_TOKEN);

// مصفوفة القوالب (يمكنك إضافة المزيد هنا كأدمن)
let templates = [
  { id: 'insta_pro', name: '📸 إنستغرام - تأكيد هوية' }
];

// دالة التحقق من الاشتراك الإجباري
async function isSubscribed(ctx) {
  try {
    const member = await ctx.telegram.getChatMember(CHANNEL_ID, ctx.from.id);
    return ['member', 'administrator', 'creator'].includes(member.status);
  } catch (e) { return false; }
}

bot.start(async (ctx) => {
  if (!(await isSubscribed(ctx))) {
    return ctx.reply(`⚠️ يجب عليك الاشتراك أولاً في القناة لتتمكن من استخدام البوت:\n${CHANNEL_ID}`);
  }

  // إنشاء أزرار القوالب تلقائياً
  const buttons = templates.map(t => [Markup.button.callback(t.name, `gen_${t.id}`)]);

  if (ctx.from.id === ADMIN_ID) {
    // خيارات إضافية للأدمن فقط
    buttons.push([Markup.button.callback('➕ إضافة قالب (قريباً)', 'admin_add')]);
    return ctx.reply('👑 أهلاً بك يا مطور. اختر القالب لتوليد رابطك أو تحكم في النظام:', Markup.inlineKeyboard(buttons));
  }

  ctx.reply('🚀 مرحباً بك! اختر القالب الذي تريد استخدامه للحصول على رابطك الخاص:', Markup.inlineKeyboard(buttons));
});

// معالج توليد الروابط الفريدة للمستخدمين
bot.action(/gen_(.+)/, (ctx) => {
  const templateId = ctx.match[1];
  const template = templates.find(t => t.id === templateId);
  
  // الرابط النهائي: رابط الموقع + ID المستخدم
  const personalLink = `${MY_TEMPLATE_URL}?id=${ctx.from.id}`;
  
  ctx.reply(`✅ تم إنشاء رابطك الخاص بنجاح:\n\n\`${personalLink}\`\n\n💡 سيصلك إشعار فوري عند فتح الرابط (IP + جهاز) وعند صيد البيانات!`, { parse_mode: 'Markdown' });
});

// منع غير الأدمن من استخدام أزرار الأدمن
bot.action('admin_add', (ctx) => {
  if (ctx.from.id !== ADMIN_ID) return ctx.answerCbQuery("❌ ليس لديك صلاحية!");
  ctx.reply("هذه الميزة متاحة لك فقط يا مطور.");
});

bot.launch();
console.log("🚀 البوت يعمل بنجاح بنظام الأدمن والمستخدمين.");
