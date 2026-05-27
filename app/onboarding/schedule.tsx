/**
 * schedule.tsx - Onboarding Çalışma Programı Ekranı (3/3)
 * 
 * Kullanıcının haftalık çalışma programını girdiği SON onboarding ekranıdır.
 * Haftada kaç gün ve günde kaç saat çalıştığını sorar.
 * Bu bilgiler saatlik ücret hesaplamasında kullanılır.
 * 
 * Akış: Welcome → Salary → Schedule (bu sayfa) → Home
 */

import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // Çentik ve home bar'dan kaçınmak için
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@/components/ui/Text';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import i18n, { setLocale } from '@/lib/i18n';

export default function ScheduleScreen() {
    const router = useRouter();
    const { setWorkingHours, finishOnboarding, language, isDarkMode } = useAppStore();

    // Haftada çalışılan gün ve günlük saat (varsayılan: 5 gün, 8 saat)
    const [daysPerWeek, setDaysPerWeek] = useState('5');
    const [hoursPerDay, setHoursPerDay] = useState('8');

    // Dil değiştiğinde i18n'i güncelle
    useEffect(() => {
        setLocale(language);
    }, [language]);

    // Haftalık toplam çalışma saati (anlık hesaplama - her değişiklikte güncellenir)
    // Örn: 5 gün × 8 saat = 40 saat/hafta
    const weeklyTotal = (parseInt(daysPerWeek) || 0) * (parseInt(hoursPerDay) || 0);

    /** "Başla" butonuna basıldığında çalışır */
    const handleFinish = () => {
        // Çalışma saatlerini store'a kaydet
        setWorkingHours({
            daily: parseInt(hoursPerDay) || 8,       // Günlük saat (geçersizse 8)
            daysPerWeek: parseInt(daysPerWeek) || 5,  // Haftalık gün (geçersizse 5)
        });
        finishOnboarding();        // Onboarding'i tamamlandı olarak işaretle
        router.replace('/home');   // Ana sayfaya git (replace = geri dönemez)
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
                        {/* İlerleme Göstergesi - 3. adım aktif (1. ve 2. adımlar yeşil = tamamlandı) */}
                        <View style={styles.progressContainer}>
                            <View style={[styles.progressDot, { backgroundColor: '#10B981' }]} />
                            <View style={[styles.progressDot, { backgroundColor: '#10B981' }]} />
                            <View style={[styles.progressDot, styles.progressDotActive]} />
                        </View>

                        {/* Spacer: Başlığı dikey olarak ortalar, klavye açılınca küçülür */}
                        <View style={styles.spacer} />

                        {/* Başlık */}
                        <View style={styles.content}>
                            <Text style={styles.emoji}>⏰</Text>
                            <Text variant="h1" style={[styles.title, { color: dark ? '#F9FAFB' : '#1F2937' }]}>
                                {i18n.t('schedule_title')}
                            </Text>
                            <Text style={[styles.subtitle, { color: dark ? '#9CA3AF' : '#6B7280' }]}>
                                {i18n.t('schedule_subtitle')}
                            </Text>
                        </View>

                        {/* Giriş Alanları - Gün ve Saat yan yana */}
                        <View style={styles.inputSection}>
                            <View style={styles.inputRow}>
                                {/* Haftalık gün sayısı */}
                                <View style={styles.inputWrapper}>
                                    <Text style={[styles.inputLabel, { color: dark ? '#9CA3AF' : '#6B7280' }]}>
                                        {i18n.t('schedule_days_label')}
                                    </Text>
                                    <Input
                                        value={daysPerWeek}
                                        onChangeText={setDaysPerWeek}
                                        placeholder="5"
                                        keyboardType="numeric"
                                    />
                                </View>
                                {/* Günlük saat sayısı */}
                                <View style={styles.inputWrapper}>
                                    <Text style={[styles.inputLabel, { color: dark ? '#9CA3AF' : '#6B7280' }]}>
                                        {i18n.t('schedule_hours_label')}
                                    </Text>
                                    <Input
                                        value={hoursPerDay}
                                        onChangeText={setHoursPerDay}
                                        placeholder="8"
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>

                            {/* Haftalık Toplam - Gün × Saat otomatik hesaplanır */}
                            <View style={[styles.totalCard, { backgroundColor: dark ? '#1F2937' : '#FFFFFF' }]}>
                                <Text style={[styles.totalLabel, { color: dark ? '#9CA3AF' : '#6B7280' }]}>
                                    {i18n.t('schedule_weekly_total')}
                                </Text>
                                <Text style={[styles.totalValue, { color: dark ? '#F9FAFB' : '#1F2937' }]}>
                                    {weeklyTotal} {i18n.t('schedule_hours_week')}
                                </Text>
                            </View>
                        </View>

                        {/* Spacer: Butonu en alta iter */}
                        <View style={styles.spacer} />

                        {/* Başla Butonu - Onboarding'i bitirir ve ana sayfaya gider */}
                        <Button
                            title={`${i18n.t('schedule_finish')} 🚀`}
                            onPress={handleFinish}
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
    inputSection: { marginBottom: 16 },
    inputRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
    inputWrapper: { flex: 1 },
    inputLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    totalCard: { padding: 20, borderRadius: 16, alignItems: 'center' },
    totalLabel: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
    totalValue: { fontSize: 28, fontWeight: 'bold' },
});
