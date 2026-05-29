'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { formatRupiah, formatDate, statusBadgeClass } from '@/utils/formatters'
import Link from 'next/link'
import { ArrowLeft, FileText, Plus } from 'lucide-react'

export default function SubscriptionDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [sub, setSub] = useState<any>(null)
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [generatingInvoice, setGeneratingInvoice] = useState(false)
  const [genError, setGenError] = useState('')

  useEffect(() => {
    Promise.all([api.get(`/api/subscriptions/${id}`), api.get(`/api/subscriptions/${id}/invoices`)]).then(([s, i]) => { setSub(s); setInvoices(i) }).finally(() => setLoading(false))
  }, [id])

  async function generateInvoice() {
    setGeneratingInvoice(true); setGenError('')
    try { await api.post(`/api/invoices/generate/${id}`, {}); const i = await api.get(`/api/subscriptions/${id}/invoices`); setInvoices(i) }
    catch (err: any) { setGenError(err.message) }
    finally { setGeneratingInvoice(false) }
  }

  if (loading) return <div className="text-center py-16 text-gray-400">Memuat...</div>
  if (!sub) return <div className="text-center py-16 text-red-500">Data tidak ditemukan</div>

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => router.push('/admin/subscriptions')} className="text-gray-400 hover:text-gray-700"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="text-2xl font-bold text-gray-900">Detail Pelanggan</h1>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-start justify-between">
          <div><h2 className="text-lg font-bold text-gray-900">{sub.customer_name}</h2><p className="text-gray-500 text-sm font-mono">{sub.pppoe_username}</p></div>
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${statusBadgeClass(sub.status)}`}>{sub.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
          <div><span className="text-gray-500">WhatsApp:</span> <span className="text-gray-900">{sub.wa_number}</span></div>
          <div><span className="text-gray-500">Paket:</span> <span className="text-gray-900">{sub.package_name}</span></div>
          <div><span className="text-gray-500">Kecepatan:</span> <span className="text-gray-900">↑{sub.speed_up_mbps} / ↓{sub.speed_down_mbps} Mbps</span></div>
          <div><span className="text-gray-500">Harga:</span> <span className="text-gray-900">Rp {formatRupiah(sub.package_price)}/bulan</span></div>
          <div><span className="text-gray-500">Tgl Tagihan:</span> <span className="text-gray-900">Setiap tgl {sub.due_day}</span></div>
          <div><span className="text-gray-500">Mulai:</span> <span className="text-gray-900">{formatDate(sub.start_date)}</span></div>
          {sub.customer_address && <div className="col-span-2"><span className="text-gray-500">Alamat:</span> <span className="text-gray-900">{sub.customer_address}</span></div>}
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Riwayat Tagihan</h2>
          <div className="flex items-center gap-3">
            {genError && <p className="text-red-600 text-sm">{genError}</p>}
            <button onClick={generateInvoice} disabled={generatingInvoice} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
              <Plus className="w-4 h-4" /> {generatingInvoice ? 'Membuat...' : 'Buat Invoice'}
            </button>
          </div>
        </div>
        {invoices.length === 0 ? <p className="text-gray-400 text-sm">Belum ada invoice</p> : (
          <div className="space-y-2">
            {invoices.map((inv: any) => (
              <Link key={inv.id} href={`/admin/invoices/${inv.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 border transition">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <div><p className="text-sm font-medium text-gray-900">{inv.invoice_number}</p><p className="text-xs text-gray-500">{formatDate(inv.period_start)} – {formatDate(inv.period_end)} | Due: {formatDate(inv.due_date)}</p></div>
                </div>
                <div className="text-right"><p className="text-sm font-semibold text-gray-900">Rp {formatRupiah(inv.amount)}</p><span className={`text-xs px-1.5 py-0.5 rounded font-medium ${statusBadgeClass(inv.status)}`}>{inv.status}</span></div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
