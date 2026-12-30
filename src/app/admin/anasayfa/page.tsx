'use client'
import { useEffect, useState } from 'react'
import AdminCrudPage from '@/components/admin/AdminCrudPage'
import Shortcodes from '@/components/admin/Shortcodes'
import { createClient } from '@/lib/supabase/client'

const baseSources = [
  { value: 'one-cikan', label: 'Öne çıkan ürünler' },
  { value: 'indirimli', label: 'İndirimli ürünler' },
  { value: 'son', label: 'Son eklenen ürünler' },
  { value: 'rozet:Çok Satan', label: 'Rozet: Çok Satan' },
  { value: 'rozet:Yeni', label: 'Rozet: Yeni' },
]

export default function AdminAnasayfaPage() {
  const [sources, setSources] = useState(baseSources)

  useEffect(() => {
    createClient().from('categories').select('slug, name').order('sort_order').then(({ data }) => {
      setSources([...baseSources, ...(data || []).map((c) => ({ value: `kat:${c.slug}`, label: `Kategori: ${c.name}` }))])
    })
  }, [])

  return (
    <div>
      <AdminCrudPage
        table="home_sections"
        title="Anasayfa Bölümleri"
        description="Anasayfadaki her bölümün yazıları, görselleri ve butonları. Sıra numarasıyla bölümlerin yerini değiştirebilir, durum rozetine tıklayarak gizleyebilirsiniz."
        newLabel="Ürün Şeridi Ekle"
        createExtra={() => ({ section_key: `urun-${Date.now().toString(36)}` })}
        canDelete={(item) => String(item.section_key).startsWith('urun-')}
        nameKey="admin_label"
        viewUrl={() => '/'}
        columns={[
          { key: 'admin_label', label: 'Bölüm', render: (item) => <span className="font-semibold">{item.admin_label || item.section_key}</span> },
          { key: 'title', label: 'Başlık', render: (item) => <span className="text-sm text-gray-500">{item.title || '-'}</span> },
        ]}
        fields={[
          { key: 'admin_label', label: 'Paneldeki adı', type: 'text', required: true },
          { key: 'title', label: 'Başlık', type: 'text' },
          { key: 'eyebrow', label: 'Üst küçük yazı', type: 'text' },
          { key: 'source', label: 'Ürün şeridinde hangi ürünler görünsün', type: 'select', options: sources, hint: 'Sadece ürün şeritlerinde kullanılır. En fazla 12 ürün gösterilir.' },
          { key: 'content', label: 'Açıklama yazısı', type: 'textarea' },
          { key: 'items', label: 'Maddeler (her satıra bir madde)', type: 'textarea', hint: 'Hero: kısa maddeler. Güven bandı: ikon | başlık | açıklama (ikonlar: nakis, kalp, kargo, kalkan, whatsapp, cetvel). Adımlar: başlık | açıklama. Kişiye özel: tik listesi.' },
          { key: 'image_url', label: 'Görsel', type: 'image', section: 'Görsel' },
          { key: 'image_alt', label: 'Görsel alt metni (SEO)', type: 'text', section: 'Görsel' },
          { key: 'button_text', label: 'Buton yazısı', type: 'text', section: 'Butonlar' },
          { key: 'button_link', label: 'Buton linki', type: 'text', section: 'Butonlar', placeholder: '/urunler veya whatsapp' },
          { key: 'button2_text', label: '2. buton yazısı (sadece hero)', type: 'text', section: 'Butonlar' },
          { key: 'button2_link', label: '2. buton linki', type: 'text', section: 'Butonlar' },
          { key: 'sort_order', label: 'Sıra', type: 'number', section: 'Butonlar' },
          { key: 'is_active', label: 'Görünsün', type: 'checkbox', section: 'Butonlar' },
        ]}
        defaultValues={{ admin_label: 'Ürün şeridi: ', source: 'one-cikan', button_text: 'Tümünü gör', button_link: '/urunler', sort_order: 0, is_active: true }}
      />
      <div className="mt-6"><Shortcodes /></div>
    </div>
  )
}
