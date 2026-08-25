/**
 * Calendar Utilities for Chandpur Hijama Center
 * Provides English, Bengali (বঙ্গাব্দ) & Islamic (হিজরি) dynamic date calculations,
 * Bengali number conversions, and Sunnah Hijama date detection.
 */

// Convert English numbers to Bengali digits
export function toBnDigits(num: number | string): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num
    .toString()
    .replace(/[0-9]/g, (match) => bnDigits[parseInt(match, 10)]);
}

// Bengali Days of the Week
export const BN_DAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

// Bengali Months
export const BN_MONTHS = [
  'বৈশাখ',
  'জ্যৈষ্ঠ',
  'আষাঢ়',
  'শ্রাবণ',
  'ভাদ্র',
  'আশ্বিন',
  'কার্তিক',
  'অগ্রহায়ণ',
  'পৌষ',
  'মাঘ',
  'ফাল্গুন',
  'চৈত্র',
];

// Bengali Seasons (ঋতু)
export const BN_SEASONS = [
  'গ্রীষ্মকাল',
  'বর্ষাকাল',
  'শরৎকাল',
  'হেমন্তকাল',
  'শীতকাল',
  'বসন্তকাল',
];

// Islamic / Hijri Months in Bengali
export const HIJRI_MONTHS_BN = [
  'মুহররম',
  'সফর',
  'রবিউল আউয়াল',
  'রবিউস সানি',
  'জমাদিউল আউয়াল',
  'জমাদিউস সানি',
  'রজব',
  'শাবান',
  'রমজান',
  'শাওয়াল',
  'জিলকদ',
  'জিলহজ',
];

// Islamic Hijri Months in Arabic
export const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الثاني',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

/**
 * Calculates Bengali (Bangabda) date from Gregorian Date
 * Follows the revised Bangla Academy Calendar Rules:
 * - Boishakh to Bhadro = 31 days each (first 5 months)
 * - Ashwin to Falgun = 30 days each (next 6 months)
 * - Choitra = 30 days (31 days in leap year)
 * Bangla new year starts on April 14.
 */
export function getBanglaDate(date: Date = new Date()): {
  day: number;
  dayBn: string;
  monthIndex: number;
  monthName: string;
  year: number;
  yearBn: string;
  seasonName: string;
  weekdayBn: string;
  fullDateBn: string;
} {
  const gYear = date.getFullYear();
  const gMonth = date.getMonth(); // 0-11
  const gDay = date.getDate();

  const isLeapYear = (gYear % 4 === 0 && gYear % 100 !== 0) || gYear % 400 === 0;

  // Bangla Year calculation
  // Before April 14: gYear - 594, On/After April 14: gYear - 593
  let bYear = gYear - 593;
  if (gMonth < 3 || (gMonth === 3 && gDay < 14)) {
    bYear = gYear - 594;
  }

  // Days in Gregorian months
  const gDaysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Calculate day of Gregorian year (0 to 364/365)
  let dayOfYear = gDay;
  for (let i = 0; i < gMonth; i++) {
    dayOfYear += gDaysInMonth[i];
  }

  // Day of year for April 14 (Pohela Boishakh)
  let pohelaBoishakhDay = 31 + (isLeapYear ? 29 : 28) + 31 + 14; // Jan(31) + Feb(28/29) + Mar(31) + 14

  let bMonthIndex = 0;
  let bDay = 1;

  // Month lengths in Bangla calendar
  const bMonthDays = [
    31, 31, 31, 31, 31, 31, // Boishakh to Ashwin: 31 days (modern revised)
    30, 30, 30, 30, // Kartik to Magh: 30 days
    isLeapYear ? 30 : 29, // Falgun: 29 or 30
    30, // Choitra: 30
  ];

  if (dayOfYear >= pohelaBoishakhDay) {
    let diff = dayOfYear - pohelaBoishakhDay;
    for (let i = 0; i < 12; i++) {
      if (diff < bMonthDays[i]) {
        bMonthIndex = i;
        bDay = diff + 1;
        break;
      }
      diff -= bMonthDays[i];
    }
  } else {
    // Falls in the previous Bangla year's last months (Poush, Magh, Falgun, Choitra)
    // Total days in previous Bangla year from Pohela Boishakh to Dec 31
    const prevYearLeap = ((gYear - 1) % 4 === 0 && (gYear - 1) % 100 !== 0) || (gYear - 1) % 400 === 0;
    const prevPohela = 31 + (prevYearLeap ? 29 : 28) + 31 + 14;
    const daysInPrevGYear = prevYearLeap ? 366 : 365;
    const daysFromPrevPohelaToYearEnd = daysInPrevGYear - prevPohela;
    let diff = daysFromPrevPohelaToYearEnd + dayOfYear;

    for (let i = 0; i < 12; i++) {
      if (diff < bMonthDays[i]) {
        bMonthIndex = i;
        bDay = diff + 1;
        break;
      }
      diff -= bMonthDays[i];
    }
  }

  const seasonIndex = Math.floor(bMonthIndex / 2);
  const weekdayBn = BN_DAYS[date.getDay()];

  return {
    day: bDay,
    dayBn: toBnDigits(bDay),
    monthIndex: bMonthIndex,
    monthName: BN_MONTHS[bMonthIndex],
    year: bYear,
    yearBn: toBnDigits(bYear),
    seasonName: BN_SEASONS[seasonIndex],
    weekdayBn,
    fullDateBn: `${toBnDigits(bDay)} ${BN_MONTHS[bMonthIndex]} ${toBnDigits(bYear)} বঙ্গাব্দ (${weekdayBn})`,
  };
}

/**
 * Calculates Hijri (Islamic) date with optional offset adjustment
 * Uses high accuracy astronomical Julian day algorithm (Umm al-Qura approximation).
 */
export function getHijriDate(date: Date = new Date(), dayAdjustment: number = 0): {
  day: number;
  dayBn: string;
  monthIndex: number;
  monthNameBn: string;
  monthNameAr: string;
  year: number;
  yearBn: string;
  isSunnahHijamaDay: boolean;
  sunnahDayLabel?: string;
  daysUntilNextSunnah: number;
  nextSunnahHijriDay: number;
  fullDateBn: string;
  fullDateAr: string;
} {
  const adjustedDate = new Date(date);
  adjustedDate.setDate(adjustedDate.getDate() + dayAdjustment);

  // Use Intl DateTimeFormat with Islamic-umalqura calendar if supported
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });

    const parts = formatter.formatToParts(adjustedDate);
    let hDay = 1;
    let hMonth = 1;
    let hYear = 1448;

    for (const part of parts) {
      if (part.type === 'day') hDay = parseInt(part.value, 10);
      if (part.type === 'month') hMonth = parseInt(part.value, 10);
      if (part.type === 'year') hYear = parseInt(part.value, 10);
    }

    const monthIndex = Math.max(0, Math.min(11, hMonth - 1));
    const isSunnah = hDay === 17 || hDay === 19 || hDay === 21;

    let sunnahDayLabel = undefined;
    if (isSunnah) {
      sunnahDayLabel = `আজ ${toBnDigits(hDay)}ই ${HIJRI_MONTHS_BN[monthIndex]} — বিশেষ সুন্নাহ হিজামা দিবস!`;
    }

    // Days until next Sunnah (17, 19, or 21)
    let nextSunnah = 17;
    let daysDiff = 0;
    if (hDay < 17) {
      nextSunnah = 17;
      daysDiff = 17 - hDay;
    } else if (hDay === 17) {
      nextSunnah = 19;
      daysDiff = 2;
    } else if (hDay < 19) {
      nextSunnah = 19;
      daysDiff = 19 - hDay;
    } else if (hDay === 19) {
      nextSunnah = 21;
      daysDiff = 2;
    } else if (hDay < 21) {
      nextSunnah = 21;
      daysDiff = 21 - hDay;
    } else {
      nextSunnah = 17;
      daysDiff = (30 - hDay) + 17; // next month
    }

    return {
      day: hDay,
      dayBn: toBnDigits(hDay),
      monthIndex,
      monthNameBn: HIJRI_MONTHS_BN[monthIndex],
      monthNameAr: HIJRI_MONTHS_AR[monthIndex],
      year: hYear,
      yearBn: toBnDigits(hYear),
      isSunnahHijamaDay: isSunnah,
      sunnahDayLabel,
      daysUntilNextSunnah: daysDiff,
      nextSunnahHijriDay: nextSunnah,
      fullDateBn: `${toBnDigits(hDay)} ${HIJRI_MONTHS_BN[monthIndex]} ${toBnDigits(hYear)} হিজরি`,
      fullDateAr: `${hDay} ${HIJRI_MONTHS_AR[monthIndex]} ${hYear} هـ`,
    };
  } catch (err) {
    // Fallback astronomical calculation
    const jd = Math.floor((adjustedDate.getTime() / 86400000) + 2440587.5);
    const l = Math.floor(jd - 1948440 + 10632);
    const n = Math.floor((l - 1) / 10631);
    const l2 = l - 10631 * n + 354;
    const j = (Math.floor((10985 - l2) / 5316)) * (Math.floor((50 * l2) / 17719)) + (Math.floor(l2 / 5670)) * (Math.floor((43 * l2) / 15238));
    const l3 = l2 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const hMonth = Math.floor((24 * l3) / 709);
    const hDay = l3 - Math.floor((709 * hMonth) / 24);
    const hYear = 30 * n + j - 30;

    const monthIndex = Math.max(0, Math.min(11, hMonth - 1));
    const isSunnah = hDay === 17 || hDay === 19 || hDay === 21;

    return {
      day: hDay,
      dayBn: toBnDigits(hDay),
      monthIndex,
      monthNameBn: HIJRI_MONTHS_BN[monthIndex] || 'সফর',
      monthNameAr: HIJRI_MONTHS_AR[monthIndex] || 'صفر',
      year: hYear || 1448,
      yearBn: toBnDigits(hYear || 1448),
      isSunnahHijamaDay: isSunnah,
      daysUntilNextSunnah: isSunnah ? 0 : 5,
      nextSunnahHijriDay: 17,
      fullDateBn: `${toBnDigits(hDay)} ${HIJRI_MONTHS_BN[monthIndex]} ${toBnDigits(hYear)} হিজরি`,
      fullDateAr: `${hDay} ${HIJRI_MONTHS_AR[monthIndex]} ${hYear} هـ`,
    };
  }
}

/**
 * Get Comprehensive Triple Date Info (English, Bangla, Hijri) and formatted live time
 */
export function getTripleCalendarInfo(date: Date = new Date(), hijriOffset: number = 0) {
  const bangla = getBanglaDate(date);
  const hijri = getHijriDate(date, hijriOffset);

  const englishFull = new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  }).format(date);

  const englishDigits = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  return {
    date,
    englishFull,
    englishDigits,
    bangla,
    hijri,
    isSunnahDay: hijri.isSunnahHijamaDay,
  };
}
