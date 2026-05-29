'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { portalApi } from '@/lib/portalApi'
import { formatRupiah, formatDate, formatDateTime, statusBadgeClass } from '@/utils/formatters'
import { ArrowLeft, Download } from 'lucide-react'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

export default function PortalInvoiceDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    portalApi.get(`/api/client/invoices/${id}`).then(setInvoice).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="pt-8 text-center text-gray-400">Memuat...</div>
  if (!invoice) return <div className="pt-8 text-center text-red-500">Invoice tidak ditemukan</div>

  return (
    <div className="space-y-4 pt-2">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-mono text-gray-400">{invoice.invoice_number}</p>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBadgeClass(invoice.status)}`}>{invoice.status}</span>
        </div>
        <p className="font-bold text-2xl text-gray-900">Rp {formatRupiah(invoice.amount)}</p>
        <div className="mt-4 space-y-2 text-sm border-t pt-3">
          <div className="flex justify-between text-gray-600">
            <span>Paket</span><span className="font-medium text-gray-900">{invoice.package_name}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Kecepatan</span><span className="font-medium text-gray-900">↑{invoice.speed_up_mbps} / ↓{invoice.speed_down_mbps} Mbps</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Periode</span><span className="font-medium text-gray-900">{formatDate(invoice.period_start)} – {formatDate(invoice.period_end)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Jatuh Tempo</span><span className="font-medium text-gray-900">{formatDate(invoice.due_date)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>PPPoE</span><span className="font-mono text-gray-900">{invoice.pppoe_username}</span>
          </div>
        </div>
        <a
          href={`${BASE_URL}/api/client/invoices/${id}/pdf`}
          target="_blank"
          className="mt-4 flex items-center justify-center gap-2 w-full border border-blue-300 text-blue-600 py-2.5 rounded-lg text-sm hover:bg-blue-50 transition"
        >
          <Download className="w-4 h-4" /> Download PDF
        </a>
      </div>

      {(invoice.status === 'UNPAID' || invoice.status === 'OVERDUE') && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-2">Cara Pembayaran</h3>
          <p className="text-gray-600 text-sm">Hubungi admin untuk melakukan pembayaran. Setelah membayar, konfirmasi ke admin agar layanan dapat diaktifkan kembali.</p>
        </div>
      )}

      {invoice.payments?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Riwayat Pembayaran</h3>
          {invoice.payments.map((p: any) => (
            <div key={p.id} className="flex justify-between text-sm py-2 border-b last:border-0">
              <div>
                <p className="font-medium text-gray-900">{p.method}</p>
                <p className="text-xs text-gray-400">{formatDateTime(p.paid_at)}</p>
              </div>
              <p className="font-bold text-green-700">Rp {formatRupiah(p.amount)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
