const colors: Record<string, string> = {
  '1': 'bg-orange-100 text-orange-800', '2': 'bg-green-100 text-green-800', '3': 'bg-pink-100 text-pink-800',
  '4': 'bg-cyan-100 text-cyan-800', '5': 'bg-yellow-100 text-yellow-800',
}
export const categoryColor = (id: string) => colors[id] ?? 'bg-gray-200 text-gray-800'
