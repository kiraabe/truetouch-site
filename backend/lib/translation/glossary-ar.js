'use strict';

// Fixed values translated from this table before LibreTranslate is consulted.
// Entries marked "existing" come from lib/translations/ar.ts; the rest were added for the candidate data.
// Keys are matched case-insensitively after trimming and collapsing whitespace.
const ENTRIES = {
  // Job categories (existing)
  'Cleaners': 'عمال نظافة',
  'Electricians': 'كهربائيون',
  'Housekeepers': 'عاملات منازل',
  'Kitchen helpers': 'مساعدو مطبخ',
  'Laundry services': 'خدمات غسيل',
  'Nannies and caregivers': 'مربيات ومقدمو رعاية',
  'Waiters/waitresses': 'نُدُل ومضيفون',
  'Warehouse staff': 'عمال مستودعات',
  'Drivers': 'سائقون',

  // Countries (existing: Gulf destinations)
  'Qatar': 'قطر',
  'Oman': 'عُمان',
  'Saudi Arabia': 'السعودية',
  'Kuwait': 'الكويت',
  'Jordan': 'الأردن',
  'UAE': 'الإمارات',
  'Bahrain': 'البحرين',
  'Lebanon': 'لبنان',
  'Ethiopia': 'إثيوبيا',
  'Philippines': 'الفلبين',
  'Spain': 'إسبانيا',

  // Nationalities
  'Ethiopian': 'إثيوبي',
  'eth': 'إثيوبي',
  'philipense': 'فلبيني',

  // Religion
  'Buddhism': 'البوذية',
  'Christianity': 'المسيحية',
  'Hinduism': 'الهندوسية',
  'Islam': 'الإسلام',
  'Judaism': 'اليهودية',
  'Sikhism': 'السيخية',

  // Marital status
  'Divorced': 'مطلق',
  'Married': 'متزوج',
  'Single': 'أعزب',

  // Gender
  'Female': 'أنثى',
  'Male': 'ذكر',
  'Other': 'آخر',

  // Education
  'Bachelor': 'بكالوريوس',
  'Diploma': 'دبلوم',
  'Master': 'ماجستير',
  'Primary': 'ابتدائي',
  'Secondary': 'ثانوي',

  // Languages
  'English': 'الإنجليزية',
  'Amharic': 'الأمهرية',
  'Arabic': 'العربية',
  'French': 'الفرنسية',
  'Afaan Oromo': 'أفان أورومو',
  'Swahili': 'السواحيلية',

  // Skill levels
  'Entry': 'مبتدئ',
  'Intermediate': 'متوسط',
  'Advanced': 'متقدم',
  'Skilled': 'ماهر',
  'Semi-skilled': 'شبه ماهر',

  // Candidate skills
  'Attention to Detail': 'الاهتمام بالتفاصيل',
  'Chemical Knowledge': 'المعرفة بالمواد الكيميائية',
  'Circuit Installation': 'تركيب الدوائر الكهربائية',
  'Cleaning': 'التنظيف',
  'Dishwashing': 'غسل الأطباق',
  'Defensive Driving': 'القيادة الدفاعية',
  'Electrical Wiring': 'التمديدات الكهربائية',
  'Equipment Operation': 'تشغيل المعدات',
  'First Aid/CPR': 'الإسعافات الأولية والإنعاش القلبي الرئوي',
  'Floor Cleaning': 'تنظيف الأرضيات',
  'Forklift Operation': 'تشغيل الرافعة الشوكية',
  'Inventory Management': 'إدارة المخزون',
  'Laundry': 'الغسيل',
  'Meal Preparation': 'تحضير الوجبات',
  'Organization': 'التنظيم',
  'Patience': 'الصبر',
  'Physical Stamina': 'التحمل البدني',
  'Safety Procedures': 'إجراءات السلامة',
  'Sanitization': 'التعقيم',
  'Stain Removal': 'إزالة البقع',
  'Time Management': 'إدارة الوقت',
  'Vehicle Maintenance': 'صيانة المركبات',

  // Roles
  'Content Editor': 'محرر محتوى',
  'HR Director, Doha': 'مدير الموارد البشرية، الدوحة',

  // Cities
  'Addis Ababa': 'أديس أبابا',
  'Davao': 'داڤاو',
  'Adama (Nazret)': 'أداما (نازريت)',
  'Dessie, South Wollo, Amhara Region, Ethiopia': 'دسي، جنوب ولو، إقليم أمهرة، إثيوبيا',
  'Belg, Kirchberg (Hunsrück), Rhein-Hunsrück-Kreis, Rheinland-Pfalz, Deutschland': 'بيلغ، كيرشبرغ (هونسروك)، منطقة راين هونسروك، راينلاند بفالتس، ألمانيا',
};

const normalize = (value) => String(value).trim().replace(/\s+/g, ' ').toLowerCase();

const GLOSSARY = new Map(Object.entries(ENTRIES).map(([en, ar]) => [normalize(en), ar]));

const MINUTES_READ = /^(\d+) min read$/i;

const minutesRead = (n) => {
  if (n === 1) return 'دقيقة واحدة للقراءة';
  if (n === 2) return 'دقيقتان للقراءة';
  if (n <= 10) return `${n} دقائق للقراءة`;
  return `${n} دقيقة للقراءة`;
};

function lookupFixed(value) {
  const minutes = String(value).trim().match(MINUTES_READ);
  if (minutes) return minutesRead(Number(minutes[1]));
  return GLOSSARY.get(normalize(value)) ?? null;
}

module.exports = { lookupFixed, normalize, ENTRIES };
