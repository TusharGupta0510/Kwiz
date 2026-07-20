import { useState } from 'react'
import Button from '@components/common/Button'
import { analyticsApi } from '../analyticsApi'

interface ExportButtonProps { resultId: string }

export default function ExportButton({ resultId }: ExportButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)
    try {
      const res = await analyticsApi.exportExcel(resultId)
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `game-result-${resultId}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button variant="secondary" size="sm" loading={loading} onClick={handleExport}>
      📥 Export Excel
    </Button>
  )
}
