/**
 * _layout.tsx - Uygulamanın Ana Layout (Düzen) Dosyası
 * 
 * Bu dosya, uygulamadaki TÜM sayfaların ortak düzenini belirler.
 * Expo Router'ın "Stack" navigasyonunu kullanarak sayfalar arası geçişleri yönetir.
 * 
 * Çalışma mantığı:
 * 1. Uygulama açıldığında bu dosya ilk çalışır
 * 2. SafeAreaProvider ile telefon çentiği (notch) gibi alanlardan kaçınılır
 * 3. StatusBar ile üst durum çubuğunun rengi dark/light moda göre ayarlanır
 * 4. Stack.Screen'ler ile hangi sayfaların var olduğu ve geçiş animasyonları tanımlanır
 */

import { Stack } from 'expo-router';               // Sayfa yığını (stack) navigasyonu için
import { StatusBar } from 'expo-status-bar';         // Üst durum çubuğu kontrolü (saat, batarya vs.)
import { SafeAreaProvider } from 'react-native-safe-area-context'; // Güvenli alan (çentik/home bar koruması)
import { useAppStore } from '@/store/useAppStore';   // Global state'den dark mode bilgisini almak için

export default function Layout() {
    // Global store'dan karanlık mod durumunu al
    const { isDarkMode } = useAppStore();

    return (
        // SafeAreaProvider: Tüm alt bileşenlerin güvenli alan bilgisine erişmesini sağlar
        <SafeAreaProvider>
            {/* StatusBar: Karanlık modda beyaz, açık modda siyah simgeler gösterir */}
            <StatusBar style={isDarkMode ? 'light' : 'dark'} />

            {/* Stack: Sayfa yığını navigasyonu - headerShown:false ile üst başlık çubuğu gizlenir */}
            <Stack screenOptions={{ headerShown: false }}>
                {/* Giriş sayfası - Kullanıcıyı onboarding veya home'a yönlendirir */}
                <Stack.Screen name="index" />

                {/* Onboarding (İlk Kurulum) Sayfaları */}
                <Stack.Screen name="onboarding/welcome" options={{ animation: 'fade' }} />
                <Stack.Screen name="onboarding/salary" options={{ animation: 'slide_from_right' }} />
                <Stack.Screen name="onboarding/schedule" options={{ animation: 'slide_from_right' }} />

                {/* Ana sayfa - fade animasyonuyla açılır */}
                <Stack.Screen name="home/index" options={{ animation: 'fade' }} />

                {/* Ayarlar sayfası - modal olarak alttan yukarı açılır */}
                <Stack.Screen name="settings/index" options={{ presentation: 'modal' }} />

                {/* Nasıl Hesaplıyoruz sayfası - modal olarak alttan yukarı açılır */}
                <Stack.Screen name="how-it-works/index" options={{ presentation: 'modal' }} />
            </Stack>
        </SafeAreaProvider>
    );
}
