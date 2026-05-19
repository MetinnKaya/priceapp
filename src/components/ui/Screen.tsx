/**
 * Screen.tsx - Temel Ekran Bileşeni
 * 
 * NativeWind (Tailwind CSS for React Native) ile stillendirilmiş basit bir kapsayıcı.
 * Dark mode desteği olan tam ekran arka plan sağlar.
 * Not: Bu bileşen projede aktif olarak kullanılmıyor, Container.tsx tercih ediliyor.
 */

import { View } from 'react-native';

export const Screen = ({ children }: { children: React.ReactNode }) => (
    <View className="flex-1 bg-white dark:bg-gray-950">
        {children}
    </View>
);
