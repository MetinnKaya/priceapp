/**
 * Container.tsx - Sayfa Kapsayıcı Bileşeni
 * 
 * Sayfaların güvenli alan (safe area) içinde görüntülenmesini sağlar.
 * Telefon çentiği (notch) ve alt home bar gibi alanlardan kaçınır.
 * Opsiyonel olarak klavyeyi kapatma özelliği de sunar.
 * 
 * Kullanım: <Container>...sayfa içeriği...</Container>
 */

import React from 'react';
import { View, StyleSheet, ViewProps, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ContainerProps extends ViewProps {
    dismissKeyboard?: boolean;  // true ise boş alana tıklanınca klavye kapanır
}

export function Container({ children, style, dismissKeyboard = false, ...props }: ContainerProps) {
    // SafeAreaView ile içeriği güvenli alana yerleştir
    const content = (
        <SafeAreaView style={[styles.container, style]} {...props}>
            {children}
        </SafeAreaView>
    );

    // dismissKeyboard aktifse, boş alana dokunulduğunda klavyeyi kapat
    if (dismissKeyboard) {
        return (
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                {content}
            </TouchableWithoutFeedback>
        );
    }

    return content;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,       // Tüm ekranı kapla
        padding: 20,   // Kenarlardan 20px boşluk bırak
    },
});
