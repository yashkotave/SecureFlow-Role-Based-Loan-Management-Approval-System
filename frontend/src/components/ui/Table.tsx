import type { ReactNode } from 'react'

export interface TableColumn<Row> {
  header: string
  cell: (row: Row) => ReactNode
  className?: string
}

interface TableProps<Row> {
  columns: TableColumn<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string | number
}

export function Table<Row>({ columns, rows, getRowKey }: TableProps<Row>) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">Application results</caption>
        <thead className="bg-paper text-xs uppercase tracking-wide text-muted">
          <tr>
            {columns.map((column) => (
              <th
                scope="col"
                className={`px-5 py-4 font-semibold ${column.className ?? ''}`}
                key={column.header}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr className="text-ink" key={getRowKey(row)}>
              {columns.map((column) => (
                <td className={`px-5 py-4 ${column.className ?? ''}`} key={column.header}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
