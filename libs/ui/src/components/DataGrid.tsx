import React, { useState, useMemo, useCallback } from 'react';

/**
 * Defines the structure for a single column in the DataGrid.
 * @template T The type of data objects in the grid.
 */
interface ColumnDef<T extends object> {
  /**
   * The key from the data object to display in this column.
   * Can be a direct keyof T or a string for nested properties (e.g., "address.city").
   */
  key: keyof T | string;
  /**
   * The header content for the column. Can be a string or any ReactNode.
   */
  header: React.ReactNode;
  /**
   * An optional render function for custom cell content.
   * @param row The current data row.
   * @param rowIndex The index of the current row.
   * @param columnKey The key of the current column.
   * @returns ReactNode to render in the cell.
   */
  render?: (row: T, rowIndex: number, columnKey: keyof T | string) => React.ReactNode;
  /**
   * Optional width for the column (e.g., "100px", "20%").
   */
  width?: string | number;
  /**
   * If true, this column can be sorted. Overrides the global `sortable` prop for this column.
   */
  sortable?: boolean;
  /**
   * If true, a filter input will be displayed for this column. Overrides the global `filterable` prop for this column.
   */
  filterable?: boolean;
}

/**
 * Props for the DataGrid component.
 * @template T The type of data objects in the grid.
 */
interface DataGridProps<T extends object> {
  /**
   * The array of data objects to display in the grid.
   */
  data: T[];
  /**
   * An array of column definitions.
   */
  columns: ColumnDef<T>[];
  /**
   * A key from the data object or a function to generate a unique key for each row.
   * Defaults to row index if not provided.
   */
  rowKey?: keyof T | ((row: T) => string | number);
  /**
   * Optional callback function when a row is clicked.
   * @param row The data object of the clicked row.
   * @param rowIndex The index of the clicked row.
   */
  onRowClick?: (row: T, rowIndex: number) => void;
  /**
   * Number of rows to display per page when pagination is enabled. Defaults to 10.
   */
  pageSize?: number;
  /**
   * If true, pagination controls will be displayed. Defaults to false.
   */
  pagination?: boolean;
  /**
   * If true, all columns are sortable by default, unless `sortable` is explicitly set to false on a column.
   * Defaults to false.
   */
  sortable?: boolean;
  /**
   * If true, a global filter input and per-column filter inputs will be displayed,
   * unless `filterable` is explicitly set to false on a column. Defaults to false.
   */
  filterable?: boolean;
  /**
   * If true, a loading overlay will be displayed over the grid. Defaults to false.
   */
  loading?: boolean;
  /**
   * Message to display when there is no data to show. Defaults to "No data available".
   */
  emptyMessage?: React.ReactNode;
  /**
   * Optional CSS class name for the grid container.
   */
  className?: string;
  /**
   * Optional inline styles for the grid container.
   */
  style?: React.CSSProperties;
}

/**
 * A highly configurable and reusable data grid component for displaying tabular data.
 * It supports sorting, filtering, pagination, custom cell rendering, and loading states
 * without external dependencies.
 *
 * @template T The type of data objects in the grid.
 */
const DataGrid = <T extends object>({
  data,
  columns,
  rowKey,
  onRowClick,
  pageSize = 10,
  pagination = false,
  sortable: globalSortable = false,
  filterable: globalFilterable = false,
  loading = false,
  emptyMessage = 'No data available',
  className,
  style,
}: DataGridProps<T>) => {
  // State for sorting
  const [sortColumn, setSortColumn] = useState<keyof T | string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // State for filtering
  const [globalFilterText, setGlobalFilterText] = useState<string>('');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  // State for pagination
  const [currentPage, setCurrentPage] = useState<number>(1);

  /**
   * Helper function to safely get a value from an object, supporting nested keys (e.g., "address.city").
   * @param obj The object to retrieve the value from.
   * @param path The key or path to the value.
   * @returns The value at the specified path, or undefined if not found.
   */
  const getNestedValue = useCallback((obj: T, path: keyof T | string): any => {
    if (typeof path === 'string' && path.includes('.')) {
      return path.split('.').reduce((acc: any, part: string) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
    }
    return obj[path as keyof T];
  }, []);

  /**
   * Memoized data that has been filtered and sorted.
   */
  const processedData = useMemo(() => {
    let currentData = [...data];

    // 1. Global Filtering
    if (globalFilterable && globalFilterText) {
      const lowerCaseFilter = globalFilterText.toLowerCase();
      currentData = currentData.filter(row =>
        columns.some(col => {
          const value = getNestedValue(row, col.key);
          return String(value).toLowerCase().includes(lowerCaseFilter);
        })
      );
    }

    // 2. Column Filtering
    if (globalFilterable || columns.some(c => c.filterable)) {
      Object.entries(columnFilters).forEach(([colKey, filterText]) => {
        if (filterText) {
          const lowerCaseFilter = filterText.toLowerCase();
          currentData = currentData.filter(row => {
            const value = getNestedValue(row, colKey as keyof T);
            return String(value).toLowerCase().includes(lowerCaseFilter);
          });
        }
      });
    }

    // 3. Sorting
    if (sortColumn) {
      currentData.sort((a, b) => {
        const aValue = getNestedValue(a, sortColumn);
        const bValue = getNestedValue(b, sortColumn);

        if (aValue === bValue) return 0;

        // Handle null/undefined values: nulls/undefineds come first in asc, last in desc
        if (aValue === null || aValue === undefined) return sortDirection === 'asc' ? -1 : 1;
        if (bValue === null || bValue === undefined) return sortDirection === 'asc' ? 1 : -1;

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        }
        // Fallback for other types (e.g., boolean, objects - convert to string)
        const strA = String(aValue);
        const strB = String(bValue);
        return sortDirection === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
      });
    }

    return currentData;
  }, [data, columns, globalFilterable, globalFilterText, columnFilters, sortColumn, sortDirection, getNestedValue]);

  // Calculate total pages for pagination
  const totalPages = pagination ? Math.ceil(processedData.length / pageSize) : 1;

  /**
   * Memoized data sliced for the current page.
   */
  const paginatedData = useMemo(() => {
    if (!pagination) return processedData;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return processedData.slice(startIndex, endIndex);
  }, [processedData, pagination, currentPage, pageSize]);

  /**
   * Handles sorting when a column header is clicked.
   * @param columnKey The key of the column to sort by.
   * @param isColumnSortable Whether the specific column is marked as sortable.
   */
  const handleSort = useCallback((columnKey: keyof T | string, isColumnSortable: boolean | undefined) => {
    // Only sort if the column itself is sortable or global sort is enabled
    if (!(isColumnSortable ?? globalSortable)) return;

    if (sortColumn === columnKey) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset page on sort
  }, [sortColumn, globalSortable]);

  /**
   * Handles changes in the global filter input.
   * @param e The change event from the input.
   */
  const handleGlobalFilterChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setGlobalFilterText(e.target.value);
    setCurrentPage(1); // Reset page on filter
  }, []);

  /**
   * Handles changes in a specific column's filter input.
   * @param columnKey The key of the column being filtered.
   * @param value The new filter text.
   */
  const handleColumnFilterChange = useCallback((columnKey: string, value: string) => {
    setColumnFilters(prev => ({ ...prev, [columnKey]: value }));
    setCurrentPage(1); // Reset page on filter
  }, []);

  /**
   * Handles page changes for pagination.
   * @param page The new page number.
   */
  const handlePageChange = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  /**
   * Determines the unique key for a given row.
   * @param row The data object for the row.
   * @param index The index of the row.
   * @returns A unique key for the row.
   */
  const getRowKey = useCallback((row: T, index: number) => {
    if (rowKey) {
      return typeof rowKey === 'function' ? rowKey(row) : getNestedValue(row, rowKey);
    }
    return index;
  }, [rowKey, getNestedValue]);

  // --- Basic Inline Styles for self-containment ---
  const gridContainerStyles: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    fontFamily: 'sans-serif',
    fontSize: '0.9em',
    ...style,
  };

  const tableStyles: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    border: '1px solid #ddd',
  };

  const tableHeaderStyles: React.CSSProperties = {
    backgroundColor: '#f7f7f7',
    borderBottom: '1px solid #ddd',
    padding: '10px',
    textAlign: 'left',
    position: 'relative', // For filter input positioning
  };

  const tableCellStyles: React.CSSProperties = {
    borderBottom: '1px solid #eee',
    padding: '10px',
    textAlign: 'left',
  };

  const tableRowHoverStyles: React.CSSProperties = {
    cursor: onRowClick ? 'pointer' : 'default',
  };

  const loadingOverlayStyles: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    fontSize: '1.2em',
    color: '#555',
  };

  const paginationContainerStyles: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: '15px',
    gap: '5px',
    flexWrap: 'wrap',
  };

  const paginationButtonStyles: React.CSSProperties = {
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#f9f9f9',
    cursor: 'pointer',
    fontSize: '0.85em',
    minWidth: '30px',
    textAlign: 'center',
  };

  const paginationButtonActiveStyles: React.CSSProperties = {
    ...paginationButtonStyles,
    backgroundColor: '#007bff',
    color: 'white',
    borderColor: '#007bff',
  };

  const paginationButtonDisabledStyles: React.CSSProperties = {
    ...paginationButtonStyles,
    backgroundColor: '#e9ecef',
    color: '#6c757d',
    cursor: 'not-allowed',
  };

  const filterInputStyles: React.CSSProperties = {
    width: 'calc(100% - 16px)', // Adjust for padding
    padding: '6px 8px',
    marginTop: '5px',
    border: '1px solid #ccc',
    borderRadius: '3px',
    fontSize: '0.8em',
    boxSizing: 'border-box',
  };

  const globalFilterContainerStyles: React.CSSProperties = {
    marginBottom: '10px',
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  };

  return (
    <div className={className} style={gridContainerStyles}>
      {loading && (
        <div style={loadingOverlayStyles}>
          Loading...
        </div>
      )}

      {(globalFilterable || columns.some(c => (c.filterable ?? globalFilterable))) && (
        <div style={globalFilterContainerStyles}>
          {globalFilterable && (
            <input
              type="text"
              placeholder="Global filter..."
              value={globalFilterText}
              onChange={handleGlobalFilterChange}
              style={{ ...filterInputStyles, width: '200px' }}
            />
          )}
        </div>
      )}

      <table style={tableStyles}>
        <thead>
          <tr>
            {columns.map(col => {
              const isSortable = (col.sortable ?? globalSortable);
              const isFilterable = (col.filterable ?? globalFilterable);
              return (
                <th
                  key={String(col.key)}
                  style={{
                    ...tableHeaderStyles,
                    width: col.width,
                    ...(isSortable ? { cursor: 'pointer' } : {}),
                  }}
                  onClick={() => handleSort(col.key, isSortable)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>
                      {col.header}
                      {sortColumn === col.key && (
                        <span style={{ marginLeft: '5px' }}>
                          {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                        </span>
                      )}
                    </span>
                  </div>
                  {isFilterable && (
                    <input
                      type="text"
                      placeholder={`Filter ${String(col.header || col.key)}...`}
                      value={columnFilters[String(col.key)] || ''}
                      onChange={(e) => handleColumnFilterChange(String(col.key), e.target.value)}
                      onClick={(e) => e.stopPropagation()} // Prevent sort when clicking filter input
                      style={filterInputStyles}
                    />
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {paginatedData.length === 0 && !loading ? (
            <tr>
              <td colSpan={columns.length} style={{ ...tableCellStyles, textAlign: 'center' }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            paginatedData.map((row, rowIndex) => (
              <tr
                key={getRowKey(row, rowIndex)}
                onClick={() => onRowClick?.(row, rowIndex)}
                style={onRowClick ? tableRowHoverStyles : undefined}
              >
                {columns.map(col => (
                  <td key={String(col.key)} style={tableCellStyles}>
                    {col.render
                      ? col.render(row, rowIndex, col.key)
                      : String(getNestedValue(row, col.key))}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {pagination && totalPages > 1 && (
        <div style={paginationContainerStyles}>
          <button
            style={currentPage === 1 ? paginationButtonDisabledStyles : paginationButtonStyles}
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
          >
            First
          </button>
          <button
            style={currentPage === 1 ? paginationButtonDisabledStyles : paginationButtonStyles}
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              style={currentPage === page ? paginationButtonActiveStyles : paginationButtonStyles}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          ))}
          <button
            style={currentPage === totalPages ? paginationButtonDisabledStyles : paginationButtonStyles}
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
          <button
            style={currentPage === totalPages ? paginationButtonDisabledStyles : paginationButtonStyles}
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
          >
            Last
          </button>
        </div>
      )}
    </div>
  );
};

export default DataGrid;