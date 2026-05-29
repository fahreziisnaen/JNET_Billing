'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { formatRupiah, formatDate, formatDateTime, statusBadgeClass } from '@/utils/formatters'
import { ArrowLeft, Download } from 'lucide-react'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showPayForm, setShowPayForm] = useState(false)
  const [payForm, setPayForm] = useState({ paid_at: new Date().toISOString().slice(0, 16), amount: '', method: 'TRANSFER', reference_number: '', notes: '' })
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const [paySuccess, setPaySuccess] = useState('')

  async function load() {
    const d = await api.get(`/api/invoices/${id}`)
    setInvoice(d); setPayForm(f => ({ ...f, amount: String(d.amount) })); setLoading(false)
  }
  useEffect(() => { load() }, [id])

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault(); setPaying(true); setPayError(''); setPaySuccess('')
    try {
      const fd = new FormData()
      fd.append('invoice_id', String(id))
      Object.entries(payForm).forEach(([k, v]) => fd.append(k, v))
      if (proofFile) fd.append('proof_image', proofFile)
      const result = await api.postForm('/api/payments', fd)
      setPaySuccess(result.warning ? `Pembayaran dicatat. ⚠️ ${result.warning}` : 'Pembayaran berhasil dicatat!')
      setShowPayForm(false); load()
    } catch (err: any) { setPayError(err.message) }
    finally { setPaying(false) }
  }

  async function handleVoid() {
    if (!confirm('Void invoice ini?')) return
    await api.put(`/api/invoices/${id}/void`, {}); load()
  }

  if (loading) return <div className="text-center py-16 text-gray-400">Memuat...</div>
  if (!invoice) return <div className="text-center py-16 text-red-500">Invoice tidak ditemukan</div>

  const canPay = invoice.status === 'UNPAID' || invoice.status === 'OVERDUE'

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => router.push('/admin/invoices')} className="text-gray-400 hover:text-gray-700"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="text-2xl font-bold text-gray-900">Detail Invoice</h1>
      </div>
      {paySuccess && <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm">{paySuccess}</div>}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-start justify-between mb-4">
          <div><p className="text-xs text-gray-500 font-mono">{invoice.invoice_number}</p><h2 className="text-lg font-bold text-gray-900 mt-0.5">{invoice.customer_name}</h2><p className="text-gray-500 text-sm">{invoice.pppoe_username} | WA: {invoice.wa_number}</p></div>
          <span className={`text-sm px-3 py-1 rounded-full font-semibold ${statusBadgeClass(invoice.status)}`}>{invoice.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm border-t pt-4">
          <div><span className="text-gray-500">Paket:</span> <span className="text-gray-900">{invoice.package_name}</span></div>
          <div><span className="text-gray-500">Tagihan:</span> <span className="font-bold text-gray-900">Rp {formatRupiah(invoice.amount)}</span></div>
          <div><span className="text-gray-500">Periode:</span> <span className="text-gray-900">{formatDate(invoice.period_start)} – {formatDate(invoice.period_end)}</span></div>
          <div><span className="text-gray-500">Jatuh Tempo:</span> <span className="text-gray-900">{formatDate(invoice.due_date)}</span></div>
        </div>
        <div className="flex gap-3 mt-4">
          <a href={`${BASE_URL}/api/invoices/${id}/pdf`} target="_blank" rel="noreferrer" className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition"><Download className="w-4 h-4" /> Download PDF</a>
          {invoice.status !== 'VOID' && invoice.status !== 'PAID' && <button onClick={handleVoid} className="border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition">Void Invoice</button>}
          {canPay && <button onClick={() => setShowPayForm(!showPayForm)} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">Catat Pembayaran</button>}
        </div>
      </div>
      {showPayForm && canPay && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Form Pembayaran</h2>
          {payError && <div className="mb-3 p-2.5 bg-red-50 text-red-700 text-sm rounded-lg">{payError}</div>}
          <form onSubmit={handlePayment} className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Bayar *</label><input type="datetime-local" value={payForm.paid_at} onChange={e => setPayForm({...payForm, paid_at: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Jumlah (Rp) *</label><input type="number" value={payForm.amount} onChange={e => setPayForm({...payForm, amount: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" required /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Metode *</label><select value={payForm.method} onChange={e => setPayForm({...payForm, method: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm"><option value="TRANSFER">Transfer</option><option value="CASH">Cash</option><option value="QRIS">QRIS</option><option value="OTHER">Lainnya</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">No. Referensi</label><input value={payForm.reference_number} onChange={e => setPayForm({...payForm, reference_number: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Bukti Transfer</label><input type="file" accept="image/*,.pdf" onChange={e => setProofFile(e.target.files?.[0] || null)} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label><input value={payForm.notes} onChange={e => setPayForm({...payForm, notes: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" disabled={paying} className="bg-green-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50">{paying ? 'Menyimpan...' : 'Konfirmasi Pembayaran'}</button>
              <button type="button" onClick={() => setShowPayForm(false)} className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg text-sm hover:bg-gray-50">Batal</button>
            </div>
          </form>
        </div>
      )}
      {invoice.payments?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Riwayat Pembayaran</h2>
          <div className="space-y-2">
            {invoice.payments.map((p: any) => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg text-sm">
                <div><p className="font-medium text-gray-900">{p.method} — {p.reference_number || '-'}</p><p className="text-xs text-gray-500">{formatDateTime(p.paid_at)}</p></div>
                <p className="font-bold text-green-700">Rp {formatRupiah(p.amount)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
