'use client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatRupiah } from '@/utils/formatters'

interface RevenueData {
  month: string
  revenue: number
  invoices: number
}

interface Props { data: RevenueData[] }

function formatMonth(month: string) {
  const [year, m] = month.split('-')
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
  return `${months[parseInt(m) - 1]} ${year.slice(2)}`
}

export default function RevenueChart({ data }: Props) {
  const formatted = data.map(d => ({ ...d, label: formatMonth(d.month) }))

  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <h2 className="font-semibold text-gray-800 mb-4">Revenue 12 Bulan Terakhir</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={formatted} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(value: number) => [`Rp ${formatRupiah(value)}`, 'Revenue']}
            labelStyle={{ fontWeight: 600 }}
          />
          <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
