/**
 * salary.tsx - Onboarding Maaş Ekranı (2/3)
 * 
 * Kullanıcının aylık maaşını ve para birimini girdiği ekrandır.
 * Bu bilgiler daha sonra "bu ürün için kaç saat çalışman gerekiyor?"
 * hesaplamasında kullanılacaktır.
 * 
 * Akış: Welcome → Salary (bu sayfa) → Schedule → Home
 */

import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // Çentik ve home bar'dan kaçınmak için
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@/components/ui/Text';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import i18n, { setLocale } from '@/lib/i18n';

// Desteklenen para birimleri ve sembolleri
const currencies = [
    { code: 'TRY' as const, symbol: '₺' },
    { code: 'USD' as const, symbol: '$' },
    { code: 'EUR' as const, symbol: '€' },
];

export default function SalaryScreen() {
    const router = useRouter();
    const { setSalary, setCurrency, currency, language, isDarkMode } = useAppStore();

    // Kullanıcının girdiği maaş miktarı (henüz store'a kaydedilmedi)
    const [amount, setAmount] = useState('');
    // Seçili para birimi (store'daki varsayılan değerle başlar)
    const [selectedCurrency, setSelectedCurrency] = useState<'TRY' | 'USD' | 'EUR'>(currency);

    // Dil değiştiğinde i18n'i güncelle
    useEffect(() => {
        setLocale(language);
    }, [language]);

    /** "Devam Et" butonuna basıldığında çalışır */
    const handleNext = () => {
        if (amount) {
            setSalary(parseFloat(amount));         // Maaşı store'a kaydet (string → number)
            setCurrency(selectedCurrency);          // Para birimini store'a kaydet
            router.push('/onboarding/schedule');    // Çalışma saatleri sayfasına git
        }
    };

    const dark = isDarkMode;

    return (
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
                        {/* İlerleme Göstergesi - 2. adım aktif (1. adım yeşil = tamamlandı) */}
                        <View style={styles.progressContainer}>
                            <View style={[styles.progressDot, { backgroundColor: '#10B981' }]} />
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                            <View style={[styles.progressDot, { backgroundColor: dark ? '#374151' : '#D1D5DB' }]} />
                        </View>

                        {/* Spacer: Başlığı dikey olarak ortalar, klavye açılınca küçülür */}
                        <View style={styles.spacer} />

                        {/* Başlık */}
                        <View style={styles.content}>
                            <Text style={styles.emoji}>💰</Text>
                            <Text variant="h1" style={[styles.title, { color: dark ? '#F9FAFB' : '#1F2937' }]}>
                                {i18n.t('salary_title')}
                            </Text>
                            <Text style={[styles.subtitle, { color: dark ? '#9CA3AF' : '#6B7280' }]}>
                                {i18n.t('salary_subtitle')}
                            </Text>
                        </View>

                        {/* Para Birimi Seçimi - ₺ / $ / € butonları */}
                        <View style={styles.currencyRow}>
                            {currencies.map((curr) => (
                                <TouchableOpacity
                                    key={curr.code}
                                    onPress={() => setSelectedCurrency(curr.code)}
                                    style={[
                                        styles.currencyBtn,
                                        { borderColor: dark ? '#374151' : '#E5E7EB' },
                                        // Seçili para birimi mavi arka plana sahip olur
                                        selectedCurrency === curr.code && styles.currencyBtnActive
                                    ]}
                                >
                                    <Text style={[
                                        styles.currencyText,
                                        { color: dark ? '#9CA3AF' : '#6B7280' },
                                        selectedCurrency === curr.code && styles.currencyTextActive
                                    ]}>
                                        {curr.symbol}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Maaş Girişi */}
                        <View style={styles.inputSection}>
                            <Input
                                value={amount}
                                onChangeText={setAmount}
                                placeholder={i18n.t('salary_placeholder')}
                                keyboardType="numeric"  // Sadece sayı klavyesi göster
                            />
                        </View>

                        {/* Spacer: Butonu en alta iter */}
                        <View style={styles.spacer} />

                        {/* Devam Et Butonu - Maaş girilmeden disabled */}
                        <Button
                            title={`${i18n.t('salary_continue')} →`}
                            onPress={handleNext}
                            disabled={!amount}
                        />
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: { flex: 1 },
    safeArea: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 20 },
    progressContainer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24, marginTop: 16 },
    progressDot: { width: 8, height: 8, borderRadius: 4 },
    progressDotActive: { backgroundColor: '#3B82F6', width: 24 },
    spacer: { flex: 1 },
    content: { alignItems: 'center', marginBottom: 24 },
    emoji: { fontSize: 48, marginBottom: 12 },
    title: { textAlign: 'center', marginBottom: 8 },
    subtitle: { fontSize: 16, textAlign: 'center', maxWidth: 280 },
    currencyRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginBottom: 24 },
    currencyBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, borderWidth: 2 },
    currencyBtnActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
    currencyText: { fontSize: 24, fontWeight: 'bold' },
    currencyTextActive: { color: '#FFFFFF' },
    inputSection: { marginBottom: 16 },
});
