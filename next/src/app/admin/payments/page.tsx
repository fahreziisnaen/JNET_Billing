'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { formatRupiah, formatDateTime } from '@/utils/formatters'
import Link from 'next/link'

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { api.get('/api/payments').then(setPayments).finally(() => setLoading(false)) }, [])

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Riwayat Pembayaran</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-4 font-medium text-gray-600">Pelanggan</th>
              <th className="text-left p-4 font-medium text-gray-600">Invoice</th>
              <th className="text-left p-4 font-medium text-gray-600">Tanggal</th>
              <th className="text-left p-4 font-medium text-gray-600">Metode</th>
              <th className="text-left p-4 font-medium text-gray-600">Ref.</th>
              <th className="text-left p-4 font-medium text-gray-600">Jumlah</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={7} className="p-8 text-center text-gray-400">Memuat...</td></tr>
              : payments.length === 0 ? <tr><td colSpan={7} className="p-8 text-center text-gray-400">Belum ada pembayaran</td></tr>
              : payments.map((p: any) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="p-4"><p className="font-medium text-gray-900">{p.customer_name}</p><p className="text-xs text-gray-400">{p.pppoe_username}</p></td>
                <td className="p-4 font-mono text-xs text-gray-600">{p.invoice_number}</td>
                <td className="p-4 text-gray-600 text-xs">{formatDateTime(p.paid_at)}</td>
                <td className="p-4 text-gray-600">{p.method}</td>
                <td className="p-4 text-gray-500 text-xs">{p.reference_number || '-'}</td>
                <td className="p-4 font-bold text-green-700">Rp {formatRupiah(p.amount)}</td>
                <td className="p-4"><Link href={`/admin/invoices/${p.invoice_id}`} className="text-blue-600 hover:underline text-xs">Invoice</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
