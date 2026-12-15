/**
 * Common words that complete well-known tone sets with words in the deck
 * (ข้าว / ขาว / ข่าว, ม้า / มา / หมา…), shown as "same sound, other tones"
 * even when they aren't in the deck themselves. Pronunciation follows the
 * deck's style, so the sets line up by sound.
 */
export const TONE_SET_EXTRAS: { thai: string; pronunciation: string; english: string }[] = [
  { thai: 'ขาว', pronunciation: 'khǎau', english: 'white' },
  { thai: 'ข่าว', pronunciation: 'khàau', english: 'news' },
  { thai: 'ไม้', pronunciation: 'mái', english: 'wood / stick' },
  { thai: 'ไหม้', pronunciation: 'mâi', english: 'to burn / burnt' },
  { thai: 'ค่า', pronunciation: 'khâa', english: 'value / fee' },
  { thai: 'ข่า', pronunciation: 'khàa', english: 'galangal' },
  { thai: 'ปา', pronunciation: 'paa', english: 'to throw' },
  { thai: 'นา', pronunciation: 'naa', english: 'rice field' },
  { thai: 'หนา', pronunciation: 'nǎa', english: 'thick' },
  { thai: 'น่า', pronunciation: 'nâa', english: 'worth (doing) / -able' },
  { thai: 'ซวย', pronunciation: 'suay', english: 'unlucky' },
  { thai: 'หาง', pronunciation: 'hǎaŋ', english: 'tail' },
  { thai: 'ห่าง', pronunciation: 'hàaŋ', english: 'far apart' },
  { thai: 'สื่อ', pronunciation: 'sɯ̀ɯ', english: 'media' },
  { thai: 'ค่าย', pronunciation: 'khâai', english: 'camp' },
  { thai: 'ช่าง', pronunciation: 'châaŋ', english: 'craftsman / mechanic' },
  { thai: 'หมี่', pronunciation: 'mìi', english: 'noodles (thin)' },
  { thai: 'เสื่อ', pronunciation: 'sɯ̀ɯa', english: 'mat' },
  { thai: 'ผี', pronunciation: 'phǐi', english: 'ghost' },
  { thai: 'ขอ', pronunciation: 'khɔ̌ɔ', english: 'to ask for' },
  { thai: 'เกา', pronunciation: 'kau', english: 'to scratch' },
  { thai: 'หมู่', pronunciation: 'mùu', english: 'group' },
];
