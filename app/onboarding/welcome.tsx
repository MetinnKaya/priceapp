/**
 * welcome.tsx - Onboarding Hoşgeldin Ekranı (1/3)
 * 
 * Uygulamayı ilk kez açan kullanıcının karşılaştığı ilk ekrandır.
 * Kullanıcıdan adını alır ve dil seçimi yapmasını sağlar.
 * 
 * Akış: Welcome (bu sayfa) → Salary → Schedule → Home
 * 
 * Özellikler:
 * - Cihaz diline göre otomatik dil algılama
 * - Dil seçimi dropdown'u (🇹🇷 TR / 🇬🇧 EN)
 * - İsim girişi
 * - 3 adımlık ilerleme göstergesi (progress dots)
 * - Dark mode ve gradient arka plan desteği
 */

import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Modal, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // Çentik ve home bar'dan kaçınmak için
import { useRouter } from 'expo-router';          // Sayfalar arası gezinme
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient'; // Gradient arka plan
import { getLocales } from 'expo-localization';   // Cihaz dil ayarını okumak için
import { ChevronDown } from 'lucide-react-native'; // Aşağı ok ikonu
import { Text } from '@/components/ui/Text';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import i18n, { setLocale } from '@/lib/i18n';

// Desteklenen diller ve bayrak emojileri
const languages = [
    { code: 'tr' as const, flag: '🇹🇷' },
    { code: 'en' as const, flag: '🇬🇧' },
];

export default function WelcomeScreen() {
    const router = useRouter();
    const { setUserName, language, setLanguage, isDarkMode } = useAppStore();

    // Kullanıcının girdiği isim (local state - henüz store'a kaydedilmedi)
    const [name, setName] = useState('');
    // Dil seçimi dropdown'unun açık/kapalı durumu
    const [showLangDropdown, setShowLangDropdown] = useState(false);

    // İlk yüklemede cihazın dil ayarını algıla
    // Eğer cihaz İngilizce ise EN, değilse TR olarak başla
    useEffect(() => {
        const deviceLocale = getLocales()[0]?.languageCode;
        if (deviceLocale === 'en') {
            setLanguage('en');
            setLocale('en');
        } else {
            setLanguage('tr');
            setLocale('tr');
        }
    }, []);

    // Dil değiştiğinde i18n kütüphanesini de güncelle
    useEffect(() => {
        setLocale(language);
    }, [language]);

    /** "Devam Et" butonuna basıldığında çalışır */
    const handleNext = () => {
        if (name.trim()) {
            setUserName(name.trim());              // İsmi store'a kaydet
            router.push('/onboarding/salary');      // Maaş sayfasına yönlendir
        }
    };

    /** Dil seçildiğinde çalışır */
    const handleLanguageSelect = (code: 'tr' | 'en') => {
        setLanguage(code);          // Store'daki dili güncelle
        setLocale(code);            // i18n dilini güncelle
        setShowLangDropdown(false); // Dropdown'u kapat
    };

    const dark = isDarkMode;
    // Seçili dilin bayrak emojisini bul
    const currentFlag = languages.find(l => l.code === language)?.flag || '🇹🇷';

    return (
        // Gradient arka plan: Dark modda koyu tonlar, açık modda mavi tonlar
        <LinearGradient
            colors={dark ? ['#1F2937', '#111827', '#0F172A'] : ['#EFF6FF', '#DBEAFE', '#BFDBFE']}
            style={styles.gradient}
        >
            {/* SafeAreaView: Telefon çentiği ve home bar alanlarından otomatik kaçınır */}
            <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                {/* KeyboardAvoidingView: Klavye açıldığında içeriği yukarı kaydırır */}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    {/* ScrollView: Klavye açıkken içerik sığmazsa kaydırma sağlar */}
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        bounces={false}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Üst Bar - Dil Seçimi Butonu */}
                        <View style={styles.topBar}>
                            <TouchableOpacity
                                onPress={() => setShowLangDropdown(true)}
                                style={[styles.langBtn, { backgroundColor: dark ? 'rgba(55,65,81,0.8)' : 'rgba(255,255,255,0.8)' }]}
                            >
                                <Text style={styles.langFlag}>{currentFlag}</Text>
                                <ChevronDown size={12} color={dark ? '#9CA3AF' : '#6B7280'} />
                            </TouchableOpacity>
                        </View>

                        {/* İlerleme Göstergesi - 3 nokta (1. adım aktif) */}
                        <View style={styles.progressContainer}>
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                            <View style={[styles.progressDot, { backgroundColor: dark ? '#374151' : '#D1D5DB' }]} />
                            <View style={[styles.progressDot, { backgroundColor: dark ? '#374151' : '#D1D5DB' }]} />
                        </View>

                        {/* Spacer: Başlığı dikey olarak ortalar, klavye açılınca küçülür */}
                        <View style={styles.spacer} />

                        {/* Ana İçerik - Emoji, başlık ve alt başlık */}
                        <View style={styles.content}>
                            <Text style={styles.emoji}>👋</Text>
                            <Text variant="h1" style={[styles.title, { color: dark ? '#F9FAFB' : '#1F2937' }]}>
                                {i18n.t('welcome_title')}
                            </Text>
                            <Text style={[styles.subtitle, { color: dark ? '#9CA3AF' : '#6B7280' }]}>
                                {i18n.t('welcome_subtitle')}
                            </Text>
                        </View>

                        {/* İsim Girişi */}
                        <View style={styles.inputSection}>
                            <Input
                                value={name}
                                onChangeText={setName}
                                placeholder={i18n.t('welcome_name_placeholder')}
                                autoFocus  // Sayfa açıldığında otomatik odaklan
                            />
                        </View>

                        {/* Spacer: Butonu en alta iter */}
                        <View style={styles.spacer} />

                        {/* Devam Et Butonu - İsim girilmeden disabled kalır */}
                        <Button
                            title={`${i18n.t('welcome_continue')} →`}
                            onPress={handleNext}
                            disabled={!name.trim()}
                        />
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>

            {/* Dil Seçimi Modal'ı - Bayrak butonuna basılınca açılır */}
            <Modal visible={showLangDropdown} transparent animationType="fade" onRequestClose={() => setShowLangDropdown(false)}>
                {/* Overlay'e basılınca modal kapanır */}
                <Pressable style={styles.dropdownOverlay} onPress={() => setShowLangDropdown(false)}>
                    <View style={[styles.dropdownMenu, { backgroundColor: dark ? '#1F2937' : '#fff' }]}>
                        {languages.map((lang) => (
                            <TouchableOpacity
                                key={lang.code}
                                style={[styles.dropdownItem, language === lang.code && { backgroundColor: '#3B82F6' }]}
                                onPress={() => handleLanguageSelect(lang.code)}
                            >
                                <Text style={styles.dropdownFlag}>{lang.flag}</Text>
                                <Text style={[styles.dropdownText, { color: language === lang.code ? '#fff' : (dark ? '#F9FAFB' : '#1F2937') }]}>
                                    {lang.code.toUpperCase()}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </Pressable>
            </Modal>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: { flex: 1 },
    safeArea: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 20 },
    topBar: { flexDirection: 'row', marginBottom: 16, marginTop: 16 },
    langBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
    langFlag: { fontSize: 16 },
    progressContainer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
    progressDot: { width: 8, height: 8, borderRadius: 4 },
    progressDotActive: { backgroundColor: '#3B82F6', width: 24 },
    spacer: { flex: 1 },
    content: { alignItems: 'center' },
    emoji: { fontSize: 56, marginBottom: 16 },
    title: { textAlign: 'center', marginBottom: 8 },
    subtitle: { fontSize: 16, textAlign: 'center', maxWidth: 280, lineHeight: 24 },
    inputSection: { marginBottom: 16 },
    dropdownOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', paddingTop: 100, paddingLeft: 24 },
    dropdownMenu: { width: 80, borderRadius: 12, padding: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 },
    dropdownItem: { flexDirection: 'row', alignItems: 'center', padding: 8, borderRadius: 8, gap: 6 },
    dropdownFlag: { fontSize: 16 },
    dropdownText: { fontSize: 12, fontWeight: '600' },
});
