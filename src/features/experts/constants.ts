// Sunucu sayfası ve "use client" bileşeni birlikte kullanır; client modülünden
// sabit import etmek sunucu tarafında değer yerine referans döndürür.
export const EXPERTS_PAGE_SIZE = 20;

// Fiyatlar revize edilirken uzman kartlarındaki fiyat gizli; true yapınca fiyatlar geri gelir.
export const SHOW_EXPERT_PRICES: boolean = false;
