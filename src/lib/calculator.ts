/**
 * calculator.ts - Zaman Maliyeti Hesaplayıcı
 * 
 * Bir ürünün fiyatını, kullanıcının maaşına göre
 * "Bu ürün için kaç saat çalışman gerekiyor?" sorusuna cevap verir.
 */

import { getCurrentMonthWorkInfo } from './calendar2026';

/** Kullanıcının çalışma programı */
export interface WorkingHours {
    daily: number;        // Günde kaç saat çalışıyor (örn: 8)
    daysPerWeek: number;  // Haftada kaç gün çalışıyor (örn: 5)
}

/** Hesaplama sonucunun yapısı - zaman maliyetini farklı birimlerle gösterir */
export interface CostBreakdown {
    totalSeconds: number;  // Toplam saniye
    months: number;        // Ay sayısı
    days: number;          // Gün sayısı
    hours: number;         // Saat sayısı
    minutes: number;       // Dakika sayısı
    seconds: number;       // Saniye sayısı
}

/**
 * calculateTimeCost - Ana hesaplama fonksiyonu
 * @param price - Ürünün fiyatı
 * @param monthlySalary - Aylık maaş
 * @param schedule - Çalışma programı
 */
export const calculateTimeCost = (
    price: number,
    monthlySalary: number,
    schedule: WorkingHours
): CostBreakdown => {
    // Geçersiz değerler için sıfır döndür
    if (monthlySalary <= 0 || price <= 0) {
        return { totalSeconds: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    // Gerçek takvime göre bu ayki çalışma günü sayısı
    const currentMonthInfo = getCurrentMonthWorkInfo(schedule.daysPerWeek);
    const workingDaysThisMonth = currentMonthInfo.workingDays;

    // Aylık toplam çalışma saati (gerçek takvime göre)
    const totalMonthlyHours = workingDaysThisMonth * schedule.daily;

    // Saatlik ve saniye başına ücret
    const salaryPerHour = monthlySalary / totalMonthlyHours;
    const salaryPerSecond = salaryPerHour / 3600;

    if (salaryPerSecond <= 0) {
        return { totalSeconds: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    // Ürün için gereken toplam saniye
    const totalSecondsNeeded = Math.ceil(price / salaryPerSecond);

    // Saniyeyi iş günü/saat formatına çevir
    const secondsPerWorkDay = schedule.daily * 3600;
    let remainingSeconds = totalSecondsNeeded;

    // Kaç tam iş günü?
    const days = Math.floor(remainingSeconds / secondsPerWorkDay);
    remainingSeconds %= secondsPerWorkDay;

    // Kaç saat?
    const hours = Math.floor(remainingSeconds / 3600);
    remainingSeconds %= 3600;

    // Kaç dakika ve saniye?
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    // Günleri aya çevir (bu ayın iş günü sayısına göre)
    let months = 0;
    let displayDays = days;

    if (displayDays >= workingDaysThisMonth) {
        months = Math.floor(displayDays / workingDaysThisMonth);
        displayDays = Math.floor(displayDays % workingDaysThisMonth);
    }

    return {
        totalSeconds: totalSecondsNeeded,
        months,
        days: displayDays,
        hours,
        minutes,
        seconds
    };
};
