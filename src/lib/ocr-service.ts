/**
 * ocr-service.ts
 * 
 * Fişlerden veya etiketlerden ürün adlarını ve fiyatlarını çıkartan basit bir parser.
 * Google ML Kit'in döndürdüğü metin bloklarını analiz eder.
 */

export interface ParsedItem {
    name: string;
    price: number;
}

export interface ParseResult {
    items: ParsedItem[];
    total: number;
}

/**
 * Fiyat formatını parse eder. Örn: "15,50", "42", "185.00 TL" -> 15.5, 42, 185
 */
const parsePrice = (text: string): number | null => {
    // Rakam ve virgül/nokta içeren, muhtemelen fiyat olan kısımları ayıkla
    // Örn: "42 TL" -> "42", "15,50" -> "15.50"
    const cleaned = text.replace(/[^0-9,\.]/g, '');
    if (!cleaned) return null;
    
    // Virgülleri noktaya çevir ki parseFloat çalışsın
    const normalized = cleaned.replace(',', '.');
    const value = parseFloat(normalized);
    
    return isNaN(value) ? null : value;
};

/**
 * Basit Fiş Parser'ı
 * Gelen ham metni satır satır okur, fiyat içeren satırları ürün olarak yakalar.
 * "Toplam" kelimesi geçen satırları ayrıca tespit eder.
 */
export const parseReceiptText = (rawText: string): ParseResult => {
    const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    const items: ParsedItem[] = [];
    let total = 0;
    
    // Fiyat yakalamak için regex (örn: 15.00, 42, 15,50 TL vs)
    // Sonda rakamlarla biten veya TL, USD gibi ibareler olan kısımlar
    const priceRegex = /([\d\.,]+)\s*(?:TL|TRY|USD|EUR)?$/i;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // "Top", "Toplam", "Total" gibi kelimeleri ara (büyük/küçük harf duyarsız)
        const isTotalLine = /(toplam|total|genel\s*toplam)/i.test(line);

        const match = line.match(priceRegex);
        
        if (match) {
            // Fiyat kısmını satırdan çıkar
            const priceText = match[1];
            const priceStrFull = match[0]; // "15.00 TL" vs
            const price = parsePrice(priceText);
            
            if (price !== null) {
                // Ürün adı, fiyat çıkarıldıktan sonra kalan kısımdır
                let name = line.replace(priceStrFull, '').trim();
                
                // Eğer isim çok kısaysa (örn 1-2 harf) muhtemelen hatalı okumadır, üst satıra bak
                if (name.length < 3 && i > 0) {
                     // Bazen isim bir üst satırda, fiyat alt satırda olur
                     const prevLine = lines[i-1];
                     // Eğer üst satırda fiyat yoksa, o isimdir
                     if (!priceRegex.test(prevLine)) {
                         name = prevLine;
                     }
                }

                // İsim boşsa "Ürün" yaz
                if (!name) name = "Ürün";

                if (isTotalLine) {
                    total = price;
                } else {
                    // Vergi, KDV gibi satırları filtrele (opsiyonel)
                    if (!/(kdv|vergi|nakit|kredi\s*karti)/i.test(name)) {
                         items.push({ name, price });
                    }
                }
            }
        }
    }

    // Eğer Toplam satırı bulunamadıysa, ürünlerin fiyatını topla
    if (total === 0 && items.length > 0) {
        total = items.reduce((sum, item) => sum + item.price, 0);
    }

    return { items, total };
};
