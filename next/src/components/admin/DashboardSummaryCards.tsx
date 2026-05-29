import { Users, FileText, CheckCircle, AlertCircle, Clock, WifiOff } from 'lucide-react'
import { formatRupiah } from '@/utils/formatters'

interface Summary {
  active_subscriptions: number
  suspended_subscriptions: number
  monthly_total: number
  paid_count: number
  paid_total: number
  unpaid_count: number
  unpaid_total: number
  due_today_count: number
}

interface Props { summary: Summary }

export default function DashboardSummaryCards({ summary }: Props) {
  const cards = [
    {
      label: 'Pelanggan Aktif',
      value: summary.active_subscriptions,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      label: 'Tagihan Bulan Ini',
      value: `Rp ${formatRupiah(summary.monthly_total)}`,
      icon: FileText,
      color: 'bg-purple-500',
    },
    {
      label: 'Sudah Lunas',
      value: `${summary.paid_count} (Rp ${formatRupiah(summary.paid_total)})`,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      label: 'Belum Bayar',
      value: `${summary.unpaid_count} (Rp ${formatRupiah(summary.unpaid_total)})`,
      icon: AlertCircle,
      color: 'bg-yellow-500',
    },
    {
      label: 'Jatuh Tempo Hari Ini',
      value: summary.due_today_count,
      icon: Clock,
      color: 'bg-orange-500',
    },
    {
      label: 'Terisolir',
      value: summary.suspended_subscriptions,
      icon: WifiOff,
      color: 'bg-red-500',
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
          <div className={`${card.color} text-white rounded-lg p-3`}>
            <card.icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">{card.label}</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
