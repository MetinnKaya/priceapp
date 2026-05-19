/**
 * Button.tsx - Özel Buton Bileşeni
 * 
 * Uygulama genelinde kullanılan yeniden kullanılabilir buton bileşeni.
 * 3 farklı görünüm (variant) ve 3 farklı boyut (size) destekler.
 * 
 * Kullanım örnekleri:
 * <Button title="Devam Et" onPress={handleNext} />                    → Mavi (primary) buton
 * <Button title="İptal" onPress={handleCancel} variant="secondary" /> → Gri buton
 * <Button title="Kapat" onPress={handleClose} variant="ghost" />      → Şeffaf buton
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';

/** Butonun alabileceği prop'lar (özellikler) */
interface ButtonProps {
    title: string;                              // Buton üzerindeki yazı
    onPress: () => void;                        // Butona basıldığında çalışacak fonksiyon
    variant?: 'primary' | 'secondary' | 'ghost'; // Görünüm tipi (varsayılan: primary)
    size?: 'sm' | 'md' | 'lg';                  // Boyut (varsayılan: md)
    disabled?: boolean;                          // Buton devre dışı mı? (varsayılan: false)
    style?: ViewStyle;                           // Ek stil özellikleri
}

export function Button({
    title,
    onPress,
    variant = 'primary',  // Varsayılan: mavi arka planlı buton
    size = 'md',           // Varsayılan: orta boyut
    disabled = false,
    style
}: ButtonProps) {
    /** Seçilen variant'a göre arka plan stilini belirle */
    const getVariantStyle = () => {
        switch (variant) {
            case 'secondary': return styles.secondary;  // Gri arka plan
            case 'ghost': return styles.ghost;            // Şeffaf arka plan
            default: return styles.primary;               // Mavi arka plan
        }
    };

    /** Seçilen variant'a göre yazı rengini belirle */
    const getTextStyle = () => {
        switch (variant) {
            case 'secondary': return styles.secondaryText;  // Koyu yazı
            case 'ghost': return styles.ghostText;            // Mavi yazı
            default: return styles.primaryText;               // Beyaz yazı
        }
    };

    /** Seçilen boyuta göre padding'i belirle */
    const getSizeStyle = () => {
        switch (size) {
            case 'sm': return styles.sm;   // Küçük buton
            case 'lg': return styles.lg;   // Büyük buton
            default: return styles.md;     // Orta buton
        }
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled}
            style={[
                styles.base,          // Temel stil (border-radius, hizalama)
                getVariantStyle(),    // Variant stili (arka plan rengi)
                getSizeStyle(),       // Boyut stili (padding)
                disabled && styles.disabled,  // Devre dışıysa yarı saydam yap
                style,                // Dışarıdan gelen ek stiller
            ]}
        >
            <Text style={[styles.text, getTextStyle(), disabled && styles.disabledText]}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    // Tüm butonlar için ortak temel stil
    base: {
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Variant stilleri (arka plan renkleri)
    primary: { backgroundColor: '#3B82F6' },     // Mavi
    secondary: { backgroundColor: '#F3F4F6' },   // Açık gri
    ghost: { backgroundColor: 'transparent' },     // Şeffaf

    // Boyut stilleri (padding değerleri)
    sm: { paddingVertical: 8, paddingHorizontal: 16 },
    md: { paddingVertical: 16, paddingHorizontal: 24 },
    lg: { paddingVertical: 20, paddingHorizontal: 32 },

    // Yazı stilleri
    text: { fontSize: 16, fontWeight: 'bold' },
    primaryText: { color: '#FFFFFF' },
    secondaryText: { color: '#1F2937' },
    ghostText: { color: '#3B82F6' },

    // Devre dışı durumu
    disabled: { opacity: 0.5 },
    disabledText: { opacity: 0.7 },
});
