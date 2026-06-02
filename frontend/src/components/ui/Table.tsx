import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useMemo } from 'react';
import Spinner from './Spinner';
import EmptyState from './EmptyState';

export default function Table({ columns, data, loading, pageSize = 10, emptyTitle, emptyDescription, emptyAction }: any) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil((data?.length || 0) / pageSize);
  const paginatedData = useMemo(() => {
    if (!data) return [];
    const start = (currentPage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, currentPage, pageSize]);

  if (loading) return <Spinner />;

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-color)]">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 ">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="table-header">{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-color)]">
            {paginatedData.map((row, rowIdx) => (
              <tr
                key={row.id || rowIdx}
                className="bg-[var(--bg-card)] hover:bg-gray-100  transition-all duration-150 animate-fade-in-up"
                style={{ animationDelay: `${rowIdx * 0.04}s` }}
              >
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className="table-cell">
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border-color)] bg-gray-50  animate-fade-in">
          <p className="text-sm text-gray-500 ">
            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, data.length)} of {data.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="btn-secondary px-3 py-1.5 disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-gray-500  px-2">{currentPage} / {totalPages}</span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="btn-secondary px-3 py-1.5 disabled:opacity-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
