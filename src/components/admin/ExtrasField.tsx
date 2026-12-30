'use client'

import { useState } from 'react'
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import ImageUpload from '@/components/admin/ImageUpload'
import { formatExtras, parseExtras, type Extra } from '@/lib/extras'

type Row = { name: string; price: string; image: string; hidden: string; question: string }

const toRows = (v: string): Row[] => parseExtras(v).map((e) => ({ name: e.name, price: String(e.price), image: e.image, hidden: e.hiddenIn.join(', '), question: e.question }))
const toExtra = (r: Row): Extra => ({ name: r.name, price: Number(r.price) || 0, image: r.image, hiddenIn: r.hidden.split(',').map((s) => s.trim()).filter(Boolean), question: r.question })

// Siparişe eklenebilen ürünler: ad, fiyat ve görsel satır satır düzenlenir.
export default function ExtrasField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [rows, setRows] = useState<Row[]>(() => toRows(value))
  const save = (next: Row[]) => { setRows(next); onChange(formatExtras(next.filter((r) => r.name.trim()).map(toExtra))) }
  const set = (i: number, patch: Partial<Row>) => save(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)))
  const move = (i: number, d: number) => {
    const next = [...rows]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    save(next)
  }

  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={i} className="flex flex-wrap items-start gap-4 border rounded-lg p-3">
          <ImageUpload value={r.image} onChange={(url) => set(i, { image: url })} />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3" style={{ minWidth: 220 }}>
            <label className="text-xs font-semibold text-gray-600">Adı<input className="admin-input" value={r.name} onChange={(e) => set(i, { name: e.target.value })} /></label>
            <label className="text-xs font-semibold text-gray-600">Fiyatı (TL)<input type="number" min={0} className="admin-input" value={r.price} onChange={(e) => set(i, { price: e.target.value })} /></label>
            <label className="text-xs font-semibold text-gray-600 md:col-span-2">Müşteriye sorulacak (isim yazılacaksa, yoksa boş)<input className="admin-input" value={r.question} onChange={(e) => set(i, { question: e.target.value })} /></label>
            <label className="text-xs font-semibold text-gray-600 md:col-span-2">Gösterilmeyecek kategoriler (kategori adresi, virgülle)<input className="admin-input" value={r.hidden} onChange={(e) => set(i, { hidden: e.target.value })} /></label>
          </div>
          <div className="flex gap-1">
            <button type="button" title="Yukarı" disabled={i === 0} onClick={() => move(i, -1)} className="p-2 disabled:opacity-30"><ArrowUp size={16} /></button>
            <button type="button" title="Aşağı" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="p-2 disabled:opacity-30"><ArrowDown size={16} /></button>
            <button type="button" title="Sil" onClick={() => save(rows.filter((_, n) => n !== i))} className="p-2 text-red-500"><Trash2 size={16} /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setRows([...rows, { name: '', price: '', image: '', hidden: '', question: '' }])} className="admin-btn admin-btn-primary"><Plus size={16} /> Ek ürün ekle</button>
    </div>
  )
}
