/**
 * Input.tsx - Özel Metin Girişi Bileşeni
 * 
 * Dark mode desteği olan yeniden kullanılabilir input (metin girişi) bileşeni.
 * Store'dan dark mode durumunu otomatik olarak alır ve renkleri buna göre ayarlar.
 * 
 * Kullanım: <Input value={text} onChangeText={setText} placeholder="Yazınız..." />
 */

import React from 'react';
import { TextInput, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import { useAppStore } from '@/store/useAppStore';

interface InputProps extends TextInputProps {
    style?: ViewStyle;  // Dışarıdan ek stil verilebilir
}

export function Input({ style, ...props }: InputProps) {
    // Store'dan dark mode durumunu al
    const { isDarkMode } = useAppStore();
    const dark = isDarkMode;

    return (
        <TextInput
            style={[
                styles.input,
                {
                    // Dark mode'a göre dinamik renkler
                    backgroundColor: dark ? '#374151' : '#FFFFFF',  // Arka plan: koyu gri / beyaz
                    color: dark ? '#F9FAFB' : '#1F2937',            // Yazı rengi: açık / koyu
                    borderColor: dark ? '#4B5563' : '#E5E7EB',      // Kenarlık rengi
                },
                style,  // Dışarıdan gelen ek stiller
            ]}
            placeholderTextColor={dark ? '#9CA3AF' : '#9CA3AF'}  // Placeholder (ipucu) yazı rengi
            {...props}  // Diğer tüm TextInput prop'larını aktar (value, onChangeText, vb.)
        />
    );
}

const styles = StyleSheet.create({
    input: {
        fontSize: 18,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 16,
    },
});
