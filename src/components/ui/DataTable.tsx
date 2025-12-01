```tsx
import React, { useState, useMemo, useEffect } from 'react';
import {
  useTable,
  useSortBy,
  useFilters,
  usePagination,
  Column,
  TableOptions,
  UseTableOptions,
  Row,
} from 'react-table';
import { matchSorter } from 'match-sorter';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSortUp, faSortDown } from '@fortawesome/free-solid-svg-icons';

interface DataTableRowProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  initialPageSize?: number;
  onRowClick?: (row: Row<T>) => void;
  loading?: boolean;
}

function fuzzyTextFilterFn<T extends object>(
  rows: Row<T>[],
  columnId: string,
  filterValue: string
) {
  return matchSorter(rows, filterValue, {
    keys: [(row) => row.values[columnId]],
  });
}

function DefaultColumnFilter<T extends object>({
  column: { filterValue, preFilteredRows, setFilter },
}: {
  column: Column<T>;
}) {
  const [filterText, setFilterText] = useState(filterValue || '');

  useEffect(() => {
    setFilterText(filterValue || '');
  }, [filterValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFilterText(value);
    setFilter(value);
  };

  return (
    <input
      value={filterText}
      onChange={handleChange}
      placeholder="Search..."
      className="form-control"
    />
  );
}

function DataTableRow<T extends object>({
  columns,
  data,
  initialPageSize = 10,
  onRowClick,
  loading = false,
}: DataTableRowProps<T>) {
  const filterTypes = useMemo(
    () => ({
      fuzzyText: fuzzyTextFilterFn,
    }),
    []
  );

  const defaultColumn = useMemo(
    () => ({
      Filter: DefaultColumnFilter,
    }),
    []
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    canPreviousPage,
    canNextPage,
    pageOptions,
    pageCount,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    state: { pageIndex, pageSize, sortBy, filters },
  } = useTable<T>(
    {
      columns,
      data,
      defaultColumn,
      filterTypes,
      initialState: {
        pageIndex: 0,
        pageSize: initialPageSize,
        sortBy: [],
        filters: [],
      },
    },
    useFilters,
    useSortBy,
    usePagination
  );

  return (
    <div className="table-responsive">
      <table {...getTableProps()} className="table table-striped">
        <thead>
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                <th {...column.getHeaderProps(column.getSortByToggleProps())}>
                  {column.render('Header')}
                  <span>
                    {column.isSorted ? (
                      column.isSortedDesc ? (
                        <FontAwesomeIcon icon={faSortDown} />
                      ) : (
                        <FontAwesomeIcon icon={faSortUp} />
                      )
                    ) : (
                      <FontAwesomeIcon icon={faSort} />
                    )}
                  </span>
                  <div>
                    {column.canFilter ? column.render('Filter') : null}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()}>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="text-center">
                Loading...
              </td>
            </tr>
          ) : page.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center">
                No data available
              </td>
            </tr>
          ) : (
            page.map((row) => {
              prepareRow(row);
              return (
                <tr
                  {...row.getRowProps()}
                  onClick={() => onRowClick?.(row)}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {row.cells.map((cell) => (
                    <td {...cell.getCellProps()}>{cell.render('Cell')}</td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      <div className="d-flex justify-content-between align-items-center mt-2">
        <div className="d-flex align-items-center">
          <span>
            Page{' '}
            <strong>
              {pageIndex + 1} of {pageOptions.length}
            </strong>{' '}
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
            }}
            className="form-select form-select-sm ms-2"
          >
            {[10, 25, 50, 100].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                Show {pageSize}
              </option>
            ))}
          </select>
        </div>
        <div>
          <button
            onClick={() => gotoPage(0)}
            disabled={!canPreviousPage}
            className="btn btn-sm btn-outline-secondary me-1"
          >
            {'<<'}
          </button>{' '}
          <button
            onClick={() => previousPage()}
            disabled={!canPreviousPage}
            className="btn btn-sm btn-outline-secondary me-1"
          >
            {'<'}
          </button>{' '}
          <button
            onClick={() => nextPage()}
            disabled={!canNextPage}
            className="btn btn-sm btn-outline-secondary me-1"
          >
            {'>'}
          </button>{' '}
          <button
            onClick={() => gotoPage(pageCount - 1)}
            disabled={!canNextPage}
            className="btn btn-sm btn-outline-secondary"
          >
            {'>>'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DataTableRow;
```