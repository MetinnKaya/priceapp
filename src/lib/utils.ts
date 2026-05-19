/**
 * utils.ts - Yardımcı Fonksiyonlar
 * 
 * cn() fonksiyonu: Tailwind CSS sınıflarını birleştirmek için kullanılır.
 * clsx ile koşullu sınıflar oluşturulur, twMerge ile çakışan sınıflar temizlenir.
 * Örn: cn('text-red', isActive && 'text-blue') → Koşula göre doğru sınıfı seçer
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
