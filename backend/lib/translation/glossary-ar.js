'use strict';

// Fixed values translated from this table before LibreTranslate is consulted.
// Entries marked "existing" come from lib/translations/ar.ts; the rest were added for the candidate data.
// Keys are matched case-insensitively after trimming and collapsing whitespace.
const ENTRIES = {
  // Job categories (existing)
  'Cleaners': 'عمال نظافة',
  'Electricians': 'كهربائيون',
  'Housekeepers': 'تدبير منزلي',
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

  // Cities
  'Addis Ababa': 'أديس أبابا',
  'Davao': 'داڤاو',
  'Adama (Nazret)': 'أداما (نازريت)',
};

const normalize = (value) => String(value).trim().replace(/\s+/g, ' ').toLowerCase();

const GLOSSARY = new Map(Object.entries(ENTRIES).map(([en, ar]) => [normalize(en), ar]));

function lookupFixed(value) {
  return GLOSSARY.get(normalize(value)) ?? null;
}

module.exports = { lookupFixed, normalize, ENTRIES };
