'use client'
import { useEffect, useState } from 'react'
import { portalApi } from '@/lib/portalApi'
import { formatRupiah, formatDate, statusBadgeClass } from '@/utils/formatters'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function PortalInvoicesPage() {
  const router = useRouter()
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    portalApi.get('/api/client/invoices').then(setInvoices).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4 pt-2">
      <button onClick={() => router.push('/portal/dashboard')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>
      <h2 className="font-bold text-gray-900 text-lg">Semua Tagihan</h2>
      {loading ? (
        <p className="text-center text-gray-400 py-8">Memuat...</p>
      ) : invoices.length === 0 ? (
        <p className="text-center text-gray-400 py-8">Belum ada tagihan</p>
      ) : (
        <div className="space-y-2">
          {invoices.map((inv: any) => (
            <Link key={inv.id} href={`/portal/invoices/${inv.id}`} className="block bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-mono">{inv.invoice_number}</p>
                  <p className="font-bold text-gray-900 text-lg">Rp {formatRupiah(inv.amount)}</p>
                  <p className="text-sm text-gray-500">{formatDate(inv.period_start)} – {formatDate(inv.period_end)}</p>
                  <p className="text-xs text-gray-400">Jatuh Tempo: {formatDate(inv.due_date)}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBadgeClass(inv.status)}`}>{inv.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
