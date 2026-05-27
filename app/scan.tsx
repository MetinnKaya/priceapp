import { View, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Camera, useCameraDevice, useCameraPermission, usePhotoOutput } from 'react-native-vision-camera';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { X, ArrowLeft } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { calculateTimeCost, CostBreakdown } from '@/lib/calculator';
import { parseReceiptText, ParseResult } from '@/lib/ocr-service';
import i18n from '@/lib/i18n';

export default function ScanScreen() {
    const router = useRouter();
    const { hasPermission, requestPermission } = useCameraPermission();
    const device = useCameraDevice('back');
    const photoOutput = usePhotoOutput();

    const { salary, workingHours, isDarkMode, currency, addToHistory } = useAppStore();

    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<ParseResult | null>(null);
    const [timeCost, setTimeCost] = useState<CostBreakdown | null>(null);

    useEffect(() => {
        if (!hasPermission) {
            requestPermission();
        }
    }, [hasPermission]);

    const handleCapture = async () => {
        try {
            setIsProcessing(true);
            const photoFile = await photoOutput.capturePhotoToFile(
                { flashMode: 'off' },
                {}
            );

            // ML Kit expects a local file URI (e.g. file://...)
            const uri = `file://${photoFile.filePath}`;
            const recognitionResult = await TextRecognition.recognize(uri);

            const parsed = parseReceiptText(recognitionResult.text);
            setResult(parsed);

            if (parsed.total > 0) {
                const cost = calculateTimeCost(parsed.total, salary, workingHours);
                setTimeCost(cost);
            }
        } catch (error) {
            console.error('OCR Error:', error);
            Alert.alert('Hata', 'Fiş okunurken bir hata oluştu.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSave = () => {
        if (result && timeCost && result.total > 0) {
            addToHistory({
                productName: 'Fiş/Fatura Taraması',
                price: result.total,
                currency: currency,
                cost: timeCost
            });
            router.push('/home');
        }
    };

    const handleRetake = () => {
        setResult(null);
        setTimeCost(null);
    };

    const dark = isDarkMode;

    // Helper to format the time string
    const formatTimeText = (cost: CostBreakdown | null) => {
        if (!cost) return '';
        const parts = [];
        if (cost.months > 0) parts.push(`${cost.months} ${i18n.t('time_months')}`);
        if (cost.days > 0) parts.push(`${cost.days} ${i18n.t('time_days')}`);
        if (cost.hours > 0) parts.push(`${cost.hours} ${i18n.t('time_hours')}`);
        if (cost.minutes > 0) parts.push(`${cost.minutes} ${i18n.t('time_minutes')}`);
        
        if (parts.length === 0 && cost.seconds > 0) {
             return `1 ${i18n.t('time_minutes')}'den az`;
        }

        return parts.join(' ');
    };

    // If no permission
    if (!hasPermission) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: dark ? '#111827' : '#F9FAFB' }]}>
                <View style={styles.permissionView}>
                    <Text variant="h2" style={{ marginBottom: 16, textAlign: 'center', color: dark ? '#FFF' : '#000' }}>
                        {i18n.t('scan_permission')}
                    </Text>
                    <Button title={i18n.t('scan_grant')} onPress={requestPermission} />
                </View>
            </SafeAreaView>
        );
    }

    // If no camera device
    if (!device) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: dark ? '#111827' : '#F9FAFB' }]}>
                <Text style={{ textAlign: 'center', color: dark ? '#FFF' : '#000' }}>Kamera bulunamadı.</Text>
            </SafeAreaView>
        );
    }

    // Show Results UI
    if (result) {
        const timeText = formatTimeText(timeCost);
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: dark ? '#111827' : '#F9FAFB' }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleRetake} style={styles.closeButton}>
                        <ArrowLeft color={dark ? '#FFF' : '#000'} size={24} />
                    </TouchableOpacity>
                </View>
                
                <ScrollView contentContainerStyle={styles.resultScroll}>
                    {/* Time Cost Sentence */}
                    {timeCost && timeText ? (
                        <View style={styles.timeCostContainer}>
                            <Text style={[styles.timeCostText, { color: dark ? '#FFF' : '#1F2937' }]}>
                                {i18n.t('scan_total_cost_prefix')} <Text style={{ fontWeight: 'bold', color: '#E53935' }}>{timeText}</Text> {i18n.t('scan_total_cost_suffix')}
                            </Text>
                        </View>
                    ) : null}

                    {/* Receipt Items List */}
                    <View style={[styles.receiptCard, { backgroundColor: dark ? '#1F2937' : '#FFFFFF', borderColor: dark ? '#374151' : '#E5E7EB' }]}>
                        {result.items.map((item, index) => (
                            <View key={index} style={styles.receiptRow}>
                                <Text style={[styles.itemName, { color: dark ? '#D1D5DB' : '#4B5563' }]} numberOfLines={1}>
                                    {item.name}
                                </Text>
                                <Text style={[styles.itemPrice, { color: dark ? '#F3F4F6' : '#111827' }]}>
                                    {item.price.toLocaleString('tr-TR')} {currency}
                                </Text>
                            </View>
                        ))}
                        
                        <View style={[styles.divider, { backgroundColor: dark ? '#4B5563' : '#E5E7EB' }]} />
                        
                        <View style={styles.receiptRow}>
                            <Text style={[styles.totalLabel, { color: dark ? '#F9FAFB' : '#111827' }]}>
                                {i18n.t('scan_total')}
                            </Text>
                            <Text style={[styles.totalPrice, { color: dark ? '#F9FAFB' : '#111827' }]}>
                                {result.total.toLocaleString('tr-TR')} {currency}
                            </Text>
                        </View>
                    </View>
                </ScrollView>

                {/* Bottom Actions */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={[styles.outlineBtn, { borderColor: dark ? '#4B5563' : '#D1D5DB' }]} onPress={handleRetake}>
                        <Text style={{ color: dark ? '#D1D5DB' : '#4B5563', fontWeight: '600' }}>{i18n.t('scan_retake')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryBtn} onPress={handleSave}>
                        <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{i18n.t('scan_save')}</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Camera UI
    return (
        <View style={styles.container}>
            <Camera
                style={StyleSheet.absoluteFill}
                device={device}
                isActive={true}
                outputs={[photoOutput]}
            />
            
            <SafeAreaView style={styles.overlay}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                        <X color="#FFF" size={28} />
                    </TouchableOpacity>
                    <Text style={styles.scanTitle}>{i18n.t('scan_title')}</Text>
                    <View style={{ width: 28 }} />
                </View>

                <View style={styles.guidelineBox}>
                    <Text style={styles.scanSubtitle}>{i18n.t('scan_subtitle')}</Text>
                </View>

                <View style={styles.captureContainer}>
                    {isProcessing ? (
                        <View style={styles.processingBtn}>
                            <ActivityIndicator color="#FFF" size="large" />
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.captureBtn} onPress={handleCapture}>
                            <View style={styles.captureInner} />
                        </TouchableOpacity>
                    )}
                </View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    permissionView: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    overlay: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 40 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, paddingHorizontal: 20 },
    closeButton: { padding: 8, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20 },
    scanTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    guidelineBox: { alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
    scanSubtitle: { color: '#FFF', fontSize: 14, textAlign: 'center' },
    captureContainer: { alignItems: 'center', marginBottom: 20 },
    captureBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
    captureInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF' },
    processingBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#3B82F6', justifyContent: 'center', alignItems: 'center' },
    
    // Result UI styles
    resultScroll: { padding: 24 },
    timeCostContainer: { marginBottom: 32, padding: 24, backgroundColor: 'rgba(229, 57, 53, 0.1)', borderRadius: 16, alignItems: 'center' },
    timeCostText: { fontSize: 24, textAlign: 'center', lineHeight: 34 },
    receiptCard: { borderRadius: 16, padding: 20, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
    receiptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
    itemName: { fontSize: 16, flex: 1, marginRight: 16 },
    itemPrice: { fontSize: 16, fontWeight: '600', minWidth: 60, textAlign: 'right' },
    divider: { height: 1, marginVertical: 12 },
    totalLabel: { fontSize: 18, fontWeight: 'bold' },
    totalPrice: { fontSize: 22, fontWeight: 'bold' },
    actionRow: { flexDirection: 'row', padding: 20, gap: 12 },
    outlineBtn: { flex: 1, paddingVertical: 16, borderWidth: 2, borderRadius: 12, alignItems: 'center' },
    primaryBtn: { flex: 2, paddingVertical: 16, backgroundColor: '#3B82F6', borderRadius: 12, alignItems: 'center' }
});
