'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { formatRupiah, formatDate, statusBadgeClass } from '@/utils/formatters'
import Link from 'next/link'

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [month, setMonth] = useState('')
  const [year, setYear] = useState(new Date().getFullYear().toString())

  async function load() {
    setLoading(true)
    const params = new URLSearchParams()
    if (status) params.append('status', status)
    if (month) params.append('month', month)
    if (year) params.append('year', year)
    const data = await api.get(`/api/invoices?${params.toString()}`)
    setInvoices(data); setLoading(false)
  }
  useEffect(() => { load() }, [status, month, year])

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Tagihan</h1>
      <div className="flex gap-3 flex-wrap">
        <select value={status} onChange={e => setStatus(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">Semua Status</option>
          {['UNPAID','PAID','OVERDUE','VOID'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={month} onChange={e => setMonth(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">Semua Bulan</option>
          {['01','02','03','04','05','06','07','08','09','10','11','12'].map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <input type="number" value={year} onChange={e => setYear(e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-24" />
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-4 font-medium text-gray-600">No. Invoice</th>
              <th className="text-left p-4 font-medium text-gray-600">Pelanggan</th>
              <th className="text-left p-4 font-medium text-gray-600">Periode</th>
              <th className="text-left p-4 font-medium text-gray-600">Jatuh Tempo</th>
              <th className="text-left p-4 font-medium text-gray-600">Tagihan</th>
              <th className="text-left p-4 font-medium text-gray-600">Status</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={7} className="p-8 text-center text-gray-400">Memuat...</td></tr>
              : invoices.length === 0 ? <tr><td colSpan={7} className="p-8 text-center text-gray-400">Tidak ada data</td></tr>
              : invoices.map((inv: any) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="p-4 font-mono text-xs text-gray-700">{inv.invoice_number}</td>
                <td className="p-4"><p className="font-medium text-gray-900">{inv.customer_name}</p><p className="text-xs text-gray-400">{inv.pppoe_username}</p></td>
                <td className="p-4 text-gray-600 text-xs">{formatDate(inv.period_start)} – {formatDate(inv.period_end)}</td>
                <td className="p-4 text-gray-600">{formatDate(inv.due_date)}</td>
                <td className="p-4 font-semibold text-gray-900">Rp {formatRupiah(inv.amount)}</td>
                <td className="p-4"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadgeClass(inv.status)}`}>{inv.status}</span></td>
                <td className="p-4"><Link href={`/admin/invoices/${inv.id}`} className="text-blue-600 hover:underline text-xs">Detail</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
