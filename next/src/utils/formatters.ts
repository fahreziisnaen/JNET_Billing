export function formatRupiah(amount: number | string): string {
  return new Intl.NumberFormat('id-ID').format(Number(amount))
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date))
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

export function normalizeWaNumber(number: string): string {
  let n = number.replace(/\D/g, '')
  if (n.startsWith('0')) n = '62' + n.slice(1)
  if (!n.startsWith('62')) n = '62' + n
  return n
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case 'PAID': return 'bg-green-100 text-green-800'
    case 'UNPAID': return 'bg-yellow-100 text-yellow-800'
    case 'OVERDUE': return 'bg-red-100 text-red-800'
    case 'VOID': return 'bg-gray-100 text-gray-600'
    case 'ACTIVE': return 'bg-green-100 text-green-800'
    case 'SUSPENDED': return 'bg-orange-100 text-orange-800'
    case 'TERMINATED': return 'bg-gray-100 text-gray-600'
    default: return 'bg-gray-100 text-gray-600'
  }
}
