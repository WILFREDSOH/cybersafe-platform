import type { Category } from '../api/assets'

const paths: Record<Category, string> = {
  computer: 'M3 4h18v13H3z M12 17v3M8 20h8',
  smartphone: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 19h2',
  tablet: 'M2 5h20v14H2zM18 5v14M20 12h.1',
  network: 'M9 2h6v5H9zM3 17h6v5H3zM15 17h6v5h-6zM12 7v5M6 17v-5h12v5',
  online_account: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
  iot_device:
    'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  website:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  server: 'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2M6 17.5h2',
  storage: 'M3 14l3-10h12l3 10v6H3zM3 14h18M16 17h2',
  other: 'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10',
}

export default function AssetIcon({ category }: { category: Category }) {
  return (
    <svg
      className="asset-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[category]} />
    </svg>
  )
}
