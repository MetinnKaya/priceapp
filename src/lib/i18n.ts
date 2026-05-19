/**
 * i18n.ts - Çoklu Dil (Internationalization) Yapılandırması
 * 
 * Bu dosya, uygulamanın farklı dillerde çalışmasını sağlar.
 * i18n-js kütüphanesi ile Türkçe ve İngilizce çeviriler yönetilir.
 * 
 * Çeviri dosyaları assets/i18n/ klasöründe JSON olarak tutulur.
 * Her bir çeviri anahtarı (key) ile ilgili dildeki metin eşleştirilir.
 * Örn: i18n.t('welcome_title') → "Hoş Geldin" (TR) veya "Welcome" (EN)
 */

import { I18n } from 'i18n-js';                  // Çoklu dil kütüphanesi
import tr from '../../assets/i18n/tr.json';        // Türkçe çeviriler
import en from '../../assets/i18n/en.json';        // İngilizce çeviriler

// i18n nesnesini oluştur ve çeviri dosyalarını yükle
const i18n = new I18n({
    en,
    tr,
});

i18n.enableFallback = true;   // Çeviri bulunamazsa varsayılan dile düş
i18n.defaultLocale = 'tr';    // Varsayılan dil: Türkçe
i18n.locale = 'tr';           // Başlangıç dili: Türkçe

/**
 * setLocale - Uygulama dilini değiştirir
 * @param locale - Yeni dil kodu ('tr' veya 'en')
 */
export const setLocale = (locale: 'tr' | 'en') => {
    i18n.locale = locale;
};

/** Kısa yol: Çeviri anahtarını metne çevirir */
export const t = (key: string) => i18n.t(key);

export default i18n;
