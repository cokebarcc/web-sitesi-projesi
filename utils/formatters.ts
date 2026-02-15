
import { MONTHS } from '../constants';

export const normalizeDoctorName = (str: any): string => {
  if (!str) return "";
  return String(str)
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleUpperCase('tr-TR')
    .replace(/İ/g, 'İ')
    .replace(/I/g, 'I')
    .replace(/Ş/g, 'Ş')
    .replace(/Ğ/g, 'Ğ')
    .replace(/Ü/g, 'Ü')
    .replace(/Ö/g, 'Ö')
    .replace(/Ç/g, 'Ç')
    .replace(/\.$/, '');
};

/** Görüntüleme için Title Case dönüşümü (Türkçe uyumlu) */
export const toTitleCaseTR = (str: string): string => {
  const lowerConjunctions = new Set(['ve', 'ile', 'veya', 'ya', 'da', 'de', 'ki', 'için', 'gibi']);
  let inParenthesis = false;
  return str
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .filter(Boolean)
    .map((w, i) => {
      // Parantez takibi
      if (w.includes('(')) inParenthesis = true;
      if (w.includes(')')) {
        const result = capitalizeWord(w);
        inParenthesis = false;
        return result;
      }
      // Parantez içindeki tüm kelimeler büyük harfle başlar (bağlaç kuralı uygulanmaz)
      if (inParenthesis) {
        return capitalizeWord(w);
      }
      // İlk kelime her zaman büyük, bağlaçlar küçük kalır
      if (i > 0 && lowerConjunctions.has(w)) {
        return w;
      }
      return capitalizeWord(w);
    })
    .join(' ');
};

const capitalizeWord = (w: string): string => {
  if (w.startsWith('(') && w.length > 1) {
    return '(' + w.charAt(1).toLocaleUpperCase('tr-TR') + w.slice(2);
  }
  return w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1);
};

export const getPeriodKey = (year: number, monthName: string): string => {
  const monthIdx = MONTHS.indexOf(monthName);
  const mm = String(monthIdx + 1).padStart(2, '0');
  return `${year}-${mm}`;
};
