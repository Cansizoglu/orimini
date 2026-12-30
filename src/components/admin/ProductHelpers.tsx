'use client'

import { useState } from 'react'
import { discountPercent, formatPrice, stripHtml } from '@/lib/site'

// Yüzde yazılınca yeni fiyatı eski fiyattan hesaplar.
export function DiscountField({ oldPrice, price, onChange }: { oldPrice: number; price: number; onChange: (oldPrice: number, price: number) => void }) {
  const [typed, setTyped] = useState<string | null>(null)
  // Hesaplama yazmaya başlanan andaki fiyattan yapılır ("10" yazarken "1" ayrıca uygulanmasın).
  const [base, setBase] = useState(0)
  const percent = discountPercent({ price, oldPrice })
  const type = (value: string) => {
    setTyped(value)
    const p = parseFloat(value.replace(',', '.'))
    if (!(p > 0 && p <= 95) || !base) return
    onChange(base, Math.round((base * (100 - p)) / 100))
  }
  return (
    <div>
      <input
        type="number" min={0} max={95} step="any" className="admin-input" placeholder="Örn. 10" aria-label="İndirim yüzdesi"
        value={typed ?? (percent || '')}
        onFocus={() => setBase(oldPrice > price ? oldPrice : price)}
        onChange={(e) => type(e.target.value)}
        onBlur={() => setTyped(null)}
      />
      <p className="text-sm font-semibold text-green-600 mt-1" role="status">
        {percent > 0
          ? `Sitede: ${formatPrice(oldPrice)} yerine ${formatPrice(price)} (%${percent} indirim)`
          : price > 0
            ? `Sitede: ${formatPrice(price)}${oldPrice > 0 ? ' (eski fiyat yeni fiyattan yüksek olmadığı için indirim görünmez)' : ''}`
            : ''}
      </p>
    </div>
  )
}

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trim() + '…' : s)

export function SeoPreview({ item, path }: { item: Record<string, unknown>; path: string }) {
  const text = (...keys: string[]) => keys.map((k) => String(item[k] ?? '').trim()).find(Boolean) ?? ''
  const title = text('seo_title', 'name', 'title')
  const description = stripHtml(text('seo_description', 'short_description', 'description'))
  return (
    <div className="border rounded-lg p-4 bg-white">
      <p className="text-xs text-green-600">{typeof window === 'undefined' ? '' : window.location.host}{path}{text('slug')}</p>
      <p style={{ color: '#1a0dab', fontSize: 18, lineHeight: 1.3, margin: '2px 0' }}>{cut(title, 60) || 'Başlık'}</p>
      <p className="text-sm text-gray-600">{cut(description, 160)}</p>
      <p className="text-xs text-gray-400 mt-1">Başlık {title.length} / 60, açıklama {description.length} / 160 karakter</p>
    </div>
  )
}
