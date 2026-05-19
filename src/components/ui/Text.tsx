/**
 * Text.tsx - Özel Metin Bileşeni
 * 
 * React Native'in varsayılan Text bileşenini genişleterek
 * farklı tipografi varyantları (başlık, alt başlık, gövde, açıklama) sunar.
 * 
 * Kullanım örnekleri:
 * <Text variant="h1">Ana Başlık</Text>      → 28px, kalın
 * <Text variant="h2">Alt Başlık</Text>       → 24px, kalın
 * <Text variant="h3">Küçük Başlık</Text>     → 20px, yarı kalın
 * <Text>Normal metin</Text>                   → 16px (varsayılan: body)
 * <Text variant="caption">Açıklama</Text>    → 14px, gri
 */

import React from 'react';
import { Text as RNText, StyleSheet, TextProps } from 'react-native';

interface CustomTextProps extends TextProps {
    variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption'; // Metin tipi
}

export function Text({ variant = 'body', style, ...props }: CustomTextProps) {
    /** Seçilen variant'a göre stil döndür */
    const getVariantStyle = () => {
        switch (variant) {
            case 'h1': return styles.h1;        // En büyük başlık
            case 'h2': return styles.h2;        // Orta başlık
            case 'h3': return styles.h3;        // Küçük başlık
            case 'caption': return styles.caption; // Küçük açıklama metni
            default: return styles.body;         // Normal metin
        }
    };

    return (
        // base stili tüm metinlere uygulanır, variant stili üzerine eklenir
        <RNText style={[styles.base, getVariantStyle(), style]} {...props} />
    );
}

const styles = StyleSheet.create({
    // Tüm metinler için varsayılan renk
    base: { color: '#1F2937' },

    // Başlık stilleri (büyükten küçüğe)
    h1: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
    h2: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
    h3: { fontSize: 20, fontWeight: '600' },

    // Gövde metni
    body: { fontSize: 16 },

    // Açıklama/alt yazı metni (küçük ve gri)
    caption: { fontSize: 14, color: '#6B7280' },
});
