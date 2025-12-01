```typescript
import React, { useState, useMemo } from 'react';

interface Column<T> {
  header: string;
  accessor: keyof T;
  sortable?: boolean;
  filterable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface Props<T> {
  data: T[];
  columns: Column<T>[];
  initialSortColumn?: keyof T;
  initialSortDirection?: 'asc' | 'desc';
  initialFilter?: { [key: string]: string };
  itemsPerPage?: number;
  className?: string;
}

const DataTable = <T,>({
  data,
  columns,
  initialSortColumn,
  initialSortDirection = 'asc',
  initialFilter = {},
  itemsPerPage = 10,
  className = '',
}: Props<T>) => {
  const [sortColumn, setSortColumn] = useState<keyof T | undefined>(initialSortColumn);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(initialSortDirection);
  const [filter, setFilter] = useState<{ [key: string]: string }>(initialFilter);
  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = (column: keyof T) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleFilterChange = (column: keyof T, value: string) => {
    setFilter({ ...filter, [String(column)]: value });
    setCurrentPage(1); // Reset to first page on filter change
  };

  const filteredData = useMemo(() => {
    let filtered = [...data];
    for (const column of columns) {
      if (column.filterable && filter[String(column.accessor)]) {
        const filterValue = filter[String(column.accessor)].toLowerCase();
        filtered = filtered.filter(row => {
          const rowValue = String(row[column.accessor]).toLowerCase();
          return rowValue.includes(filterValue);
        });
      }
    }
    return filtered;
  }, [data, columns, filter]);

  const sortedData = useMemo(() => {
    if (!sortColumn) {
      return filteredData;
    }

    const sorted = [...filteredData].sort((a, b) => {
      const aValue = a[sortColumn];
      const bValue = b[sortColumn];

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }, [filteredData, sortColumn, sortDirection]);

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, itemsPerPage, currentPage]);


  return (
    <div className={`data-table-container ${className}`}>
      <table>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={String(column.accessor)}>
                {column.sortable !== false && (
                  <button onClick={() => handleSort(column.accessor)} className="sort-button">
                    {column.header}
                    {sortColumn === column.accessor && (
                      <span> {sortDirection === 'asc' ? 'â–²' : 'â–¼'}</span>
                    )}
                  </button>
                )}
                {column.sortable === false && column.header}
              </th>
            ))}
          </tr>
          <tr>
            {columns.map(column => (
              <th key={`${String(column.accessor)}-filter`}>
                {column.filterable && (
                  <input
                    type="text"
                    value={filter[String(column.accessor)] || ''}
                    onChange={(e) => handleFilterChange(column.accessor, e.target.value)}
                    placeholder={`Filter ${column.header}`}
                  />
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map(column => (
                <td key={`${String(column.accessor)}-${rowIndex}`}>
                  {column.render ? column.render(row) : String(row[column.accessor])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
        {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default DataTable;
```