/**
 * index.tsx - Uygulamanın Giriş Noktası (Entry Point)
 * 
 * Bu dosya uygulama ilk açıldığında çalışır ve kullanıcıyı doğru sayfaya yönlendirir.
 * 
 * Çalışma mantığı:
 * - Kullanıcı onboarding'i (ilk kurulumu) tamamlamışsa → Ana sayfaya (/home) yönlendir
 * - Kullanıcı henüz onboarding yapmamışsa → Hoşgeldin sayfasına (/onboarding/welcome) yönlendir
 * 
 * Bu sayfa kendisi bir UI göstermez, sadece yönlendirme yapar.
 */

import { Redirect } from 'expo-router';             // Sayfa yönlendirmesi için
import { useAppStore } from '@/store/useAppStore';   // Global state'den onboarding durumunu almak için

export default function Index() {
    // Store'dan kullanıcının onboarding'i bitirip bitirmediğini kontrol et
    const hasFinishedOnboarding = useAppStore(state => state.hasFinishedOnboarding);

    // Onboarding tamamlanmışsa → ana sayfaya git
    if (hasFinishedOnboarding) {
        return <Redirect href="/home" />;
    }

    // Onboarding tamamlanmamışsa → hoşgeldin ekranına git
    return <Redirect href="/onboarding/welcome" />;
}
