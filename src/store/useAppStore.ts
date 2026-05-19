/**
 * useAppStore.ts - Uygulamanın Global State Yönetimi (Zustand Store)
 * 
 * Bu dosya, uygulamanın TÜM verilerini merkezi bir yerde tutar ve yönetir.
 * Zustand kütüphanesi kullanılarak oluşturulmuş bir "store"dur.
 * 
 * Neden Zustand?
 * - React Context'e göre daha performanslı (gereksiz re-render yapmaz)
 * - Kullanımı çok basit (sadece hook olarak çağırırsın)
 * - persist middleware ile veriler AsyncStorage'da saklanır (uygulama kapansa bile kaybolmaz)
 * 
 * Bu store şu verileri tutar:
 * - Kullanıcı profili (isim, maaş, para birimi, çalışma saatleri)
 * - Uygulama ayarları (dark mode, dil, onboarding durumu)
 * - Geçmiş hesaplamalar (history)
 */

import { create } from 'zustand';                              // Zustand store oluşturucu
import { persist, createJSONStorage } from 'zustand/middleware'; // Verileri kalıcı yapmak için middleware
import AsyncStorage from '@react-native-async-storage/async-storage'; // React Native'de kalıcı depolama
import { WorkingHours, CostBreakdown } from '@/lib/calculator'; // Tip tanımlarını import et

/**
 * HistoryItem - Geçmiş hesaplama kaydının yapısı
 * Her bir kayıt, kullanıcının hesapladığı bir ürün/fiyat bilgisini içerir
 */
export interface HistoryItem {
    id: string;           // Benzersiz kimlik (timestamp'ten oluşturulur)
    productName: string;  // Ürün/hizmet adı
    price: number;        // Fiyat
    currency: string;     // Para birimi (TRY, USD, EUR)
    createdAt: number;    // Oluşturulma zamanı (Unix timestamp - milisaniye)
    cost: CostBreakdown;  // Hesaplanan zaman maliyeti (gün, saat, dakika, saniye)
    status: 'pending' | 'bought' | 'skipped'; // Ürün durumu: bekliyor / satın alındı / vazgeçildi
}

/**
 * AppState - Store'daki tüm verilerin ve fonksiyonların tip tanımı
 * Bu interface, store'da ne olduğunu ve ne yapılabileceğini tanımlar
 */
interface AppState {
    // ===== PROFİL BİLGİLERİ =====
    userName: string;                    // Kullanıcının adı
    salary: number;                      // Aylık maaş
    currency: 'TRY' | 'USD' | 'EUR';   // Para birimi
    workingHours: WorkingHours;          // Çalışma saatleri (günlük saat + haftalık gün)

    // ===== UYGULAMA AYARLARI =====
    isDarkMode: boolean;                 // Karanlık mod açık/kapalı
    language: 'tr' | 'en';              // Uygulama dili
    hasFinishedOnboarding: boolean;      // İlk kurulum tamamlandı mı?

    // ===== VERİLER =====
    history: HistoryItem[];              // Geçmiş hesaplamalar listesi

    // ===== SETTER FONKSİYONLARI (Veri güncelleme) =====
    setUserName: (name: string) => void;                      // Kullanıcı adını güncelle
    setSalary: (salary: number) => void;                      // Maaşı güncelle
    setCurrency: (currency: 'TRY' | 'USD' | 'EUR') => void; // Para birimini güncelle
    setWorkingHours: (hours: WorkingHours) => void;           // Çalışma saatlerini güncelle
    setDarkMode: (mode: boolean) => void;                     // Dark mode'u aç/kapat
    setLanguage: (lang: 'tr' | 'en') => void;                // Dili değiştir

    // ===== GEÇMİŞ YÖNETİMİ =====
    addToHistory: (item: Omit<HistoryItem, 'id' | 'createdAt' | 'status'>) => void;  // Geçmişe yeni kayıt ekle
    toggleHistoryStatus: (id: string, status: 'bought' | 'skipped' | 'pending') => void; // Kayıt durumunu değiştir
    removeFromHistory: (id: string) => void;                  // Kaydı geçmişten sil

    // ===== ONBOARDING =====
    finishOnboarding: () => void;   // Onboarding'i tamamlandı olarak işaretle
    resetOnboarding: () => void;    // Tüm verileri sıfırla ve onboarding'e geri dön
}

/**
 * useAppStore - Ana store hook'u
 * 
 * create<AppState>() ile tip güvenli bir store oluşturulur.
 * persist() middleware'i ile veriler AsyncStorage'a otomatik kaydedilir.
 * 
 * Kullanım: const { salary, setSalary } = useAppStore();
 */
export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // ===== VARSAYILAN DEĞERLER =====
            userName: '',
            salary: 0,
            currency: 'TRY',
            workingHours: { daily: 9, daysPerWeek: 5 }, // Varsayılan: Günde 9 saat, haftada 5 gün

            isDarkMode: false,
            language: 'tr',
            hasFinishedOnboarding: false,
            history: [],

            // ===== SETTER FONKSİYONLARI =====
            // set() fonksiyonu ile store'daki belirli bir değer güncellenir
            setUserName: (userName) => set({ userName }),
            setSalary: (salary) => set({ salary }),
            setCurrency: (currency) => set({ currency }),
            setWorkingHours: (workingHours) => set({ workingHours }),
            setDarkMode: (isDarkMode) => set({ isDarkMode }),
            setLanguage: (language) => set({ language }),

            /**
             * addToHistory - Geçmişe yeni hesaplama ekler
             * - id olarak şu anki zaman damgası (timestamp) kullanılır
             * - createdAt ile oluşturulma zamanı kaydedilir
             * - status varsayılan olarak 'pending' (bekliyor) olarak ayarlanır
             * - Yeni kayıt listenin EN BAŞINA eklenir (son hesaplama üstte görünsün)
             */
            addToHistory: (item) => set((state) => ({
                history: [
                    {
                        ...item,
                        id: Date.now().toString(),
                        createdAt: Date.now(),
                        status: 'pending'
                    },
                    ...state.history  // Eski kayıtlar yeni kaydın altına eklenir
                ]
            })),

            /**
             * toggleHistoryStatus - Bir kaydın durumunu değiştirir
             * Örn: 'pending' → 'bought' (satın alındı olarak işaretle)
             * map() ile tüm listeyi dolaşır, eşleşen id'yi bulur ve sadece onu günceller
             */
            toggleHistoryStatus: (id, status) => set((state) => ({
                history: state.history.map(h => h.id === id ? { ...h, status } : h)
            })),

            /**
             * removeFromHistory - Bir kaydı geçmişten siler
             * filter() ile eşleşen id hariç tüm kayıtları tutar
             */
            removeFromHistory: (id) => set((state) => ({
                history: state.history.filter(h => h.id !== id)
            })),

            // Onboarding tamamlandı olarak işaretle
            finishOnboarding: () => set({ hasFinishedOnboarding: true }),

            /**
             * resetOnboarding - Tüm kullanıcı verilerini sıfırlar
             * Ayarlar sayfasındaki "Sıfırla" butonunda kullanılır
             * Onboarding, geçmiş, isim, dark mode ve dil varsayılana döner
             */
            resetOnboarding: () => set({ hasFinishedOnboarding: false, history: [], userName: '', isDarkMode: false, language: 'tr' }),
        }),
        {
            name: 'app-storage',                           // AsyncStorage'daki anahtar ismi
            storage: createJSONStorage(() => AsyncStorage), // Depolama olarak AsyncStorage kullan
        }
    )
);
