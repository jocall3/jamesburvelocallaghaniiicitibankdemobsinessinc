```typescript
import React, { useState, useMemo, useCallback } from 'react';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Input,
  Select,
  Button,
  Flex,
  Text,
  IconButton,
  useBreakpointValue,
  Spinner,
  Tooltip,
} from '@chakra-ui/react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  createColumnHelper,
} from '@tanstack/react-table';
import { ArrowUpDownIcon, ChevronLeftIcon, ChevronRightIcon, TriangleUpIcon, TriangleDownIcon } from '@chakra-ui/icons';

// --- Types ---

// Define a generic type for the data structure
type GenericData = Record<string, any>;

interface DataTableProps<TData extends GenericData> {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  pageSizeOptions?: number[];
  initialPageSize?: number;
  isLoading?: boolean;
  defaultSortKey?: keyof TData;
  defaultSortDirection?: 'asc' | 'desc';
  filterableFields?: (keyof TData)[];
  searchableFields?: (keyof TData)[];
  customActionsRenderer?: (row: TData) => React.ReactNode;
}

// Helper function to create column definitions based on data keys if not provided (basic implementation)
const createBasicColumns = <TData extends GenericData>(
  keys: (keyof TData)[]
): ColumnDef<TData, any>[] => {
  const helper = createColumnHelper<TData>();
  return keys.map((key) =>
    helper.accessor(key, {
      header: key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      cell: (info) => {
        const value = info.getValue();
        if (typeof value === 'boolean') {
          return value ? 'Yes' : 'No';
        }
        if (value === null || value === undefined) {
          return <Text color="gray.400">â</Text>;
        }
        return String(value);
      },
    })
  );
};

// --- Component ---

const DataTable = <TData extends GenericData>({
  data,
  columns,
  pageSizeOptions = [10, 25, 50, 100],
  initialPageSize = 10,
  isLoading = false,
  defaultSortKey,
  defaultSortDirection = 'asc',
  filterableFields = [],
  searchableFields = [],
  customActionsRenderer,
}: DataTableProps<TData>) => {
  const [sorting, setSorting] = useState<SortingState>(
    defaultSortKey
      ? [{ id: String(defaultSortKey), desc: defaultSortDirection === 'desc' }]
      : []
  );
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const isMobile = useBreakpointValue({ base: true, md: false });

  const tableInstance = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: initialPageSize,
      },
    },
    // Enable global filtering
    enableGlobalFilter: searchableFields.length > 0,
    globalFilterFn: (row, columnId, value) => {
      if (!value) return true;

      const columnIds = searchableFields.length > 0 ? searchableFields : columns.map(c => c.id);

      if (!columnIds.includes(columnId as keyof TData)) {
        return true; // Don't filter columns that aren't meant to be searchable
      }

      const cellValue = row.getValue(columnId as keyof TData);
      const stringValue = String(cellValue ?? '').toLowerCase();
      return stringValue.includes(String(value).toLowerCase());
    },
    // Enable column filtering for specified fields
    enableColumnFilters: filterableFields.length > 0,
    filterTypes: useMemo(() => {
        const types: Record<string, any> = {};
        filterableFields.forEach(field => {
            // Default filter type is 'includes' for strings, 'equals' for others
            types[String(field)] = {
                id: 'includes',
                fn: (value: any, filterValue: any) => {
                    if (!filterValue) return true;
                    const val = String(value ?? '').toLowerCase();
                    const filterVal = String(filterValue).toLowerCase();
                    return val.includes(filterVal);
                },
            };
        });
        return types;
    }, [filterableFields, columns]),
    
  });

  const {
    getHeaderGroups,
    getRowModel,
    setPageSize,
    setPageIndex,
    getFilteredRowModel: getFilteredRowModelInstance,
    getPaginationRowModel: getPaginationRowModelInstance,
    setGlobalFilter: setGlobalFilterInstance,
    setColumnFilters: setColumnFiltersInstance,
    getCanNextPage,
    getCanPreviousPage,
    getPageCount,
    getPageIndex,
    getPageSize,
  } = tableInstance;

  const renderSortingIcon = (header) => {
    const { isPlaceholder, column } = header.column;
    const sorted = column.getIsSorted();

    if (isPlaceholder || !sorted) {
      return <ArrowUpDownIcon ml={1} />;
    }
    return sorted === 'asc' ? (
      <TriangleUpIcon ml={1} />
    ) : (
      <TriangleDownIcon ml={1} />
    );
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGlobalFilter(e.target.value);
    setColumnFilters([]); // Clear column filters when using global search
  };
  
  const handleFilterChange = (columnId: string, value: string) => {
    const newFilters = columnFilters.map(filter => {
        if (filter.id === columnId) {
            return { id: columnId, value: value };
        }
        return filter;
    });

    if (!newFilters.some(f => f.id === columnId)) {
        newFilters.push({ id: columnId, value: value });
    }

    setColumnFilters(newFilters);
    setGlobalFilter(''); // Clear global filter when using column filters
  };

  const renderFilterControl = (column) => {
    const { id, getFilterValue, setFilterValue } = column;
    const meta = column.columnDef.meta as any;
    const fieldType = meta?.fieldType; // Assuming fieldType might be available for richer filtering

    if (!filterableFields.includes(id as keyof TData)) {
        return null;
    }

    // Basic implementation: If the filter is for a known enum/select field, use a Select
    // For now, we default to text input for simplicity on unknown types
    
    const currentValue = getFilterValue() || '';
    
    return (
        <Input
            value={currentValue as string}
            onChange={(e) => setFilterValue(e.target.value)}
            placeholder={`Filter ${String(column.id).toUpperCase()}`}
            size="sm"
            mt={1}
        />
    );
  };

  if (isLoading) {
    return (
      <Flex justify="center" align="center" minH="200px">
        <Spinner size="xl" />
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap={4}>
      {/* Controls Section: Global Search and Page Size */}
      <Flex justifyContent="space-between" wrap="wrap" gap={3}>
        
        {/* Global Filter */}
        {searchableFields.length > 0 && (
          <Input
            placeholder={`Search across ${searchableFields.join(', ')}...`}
            value={globalFilter ?? ''}
            onChange={handleSearchChange}
            width={{ base: '100%', md: '300px' }}
            size="md"
          />
        )}

        {/* Page Size Selector */}
        <Flex alignItems="center" gap={2}>
          <Text fontSize="sm">Show rows:</Text>
          <Select
            value={getPageSize()}
            onChange={(e) => {
              const pageSize = Number(e.target.value);
              setPageSize(pageSize);
              setPageIndex(0); // Reset to first page on size change
            }}
            size="sm"
            width="auto"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </Flex>
      </Flex>

      {/* Table Container */}
      <TableContainer
        borderWidth="1px"
        borderRadius="lg"
        overflowX="auto"
      >
        <Table variant="simple" size={isMobile ? 'sm' : 'md'}>
          
          {/* Table Header */}
          <Thead>
            {getHeaderGroups().map((headerGroup) => (
              <Tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const column = header.column;
                  const isSortable = column.getCanSort();
                  const isFilterable = filterableFields.includes(column.id as keyof TData);

                  return (
                    <Th
                      key={header.id}
                      onClick={isSortable ? header.column.getToggleSortingHandler() : undefined}
                      cursor={isSortable ? 'pointer' : 'default'}
                      userSelect="none"
                      p={isMobile ? 2 : 4}
                      whiteSpace="nowrap"
                      borderBottomWidth={isFilterable ? '0px' : '1px'}
                    >
                      <Flex align="center" justify={isSortable ? 'space-between' : 'flex-start'}>
                        <Flex direction="column">
                            <Flex align="center" gap={1}>
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {isSortable && renderSortingIcon(header)}
                            </Flex>

                            {/* Column Filter Rendering */}
                            {isFilterable && (
                                <Flex mt={1}>
                                    {renderFilterControl(column)}
                                </Flex>
                            )}
                        </Flex>
                      </Flex>
                    </Th>
                  );
                })}
                {customActionsRenderer && (
                    <Th p={isMobile ? 2 : 4} borderBottomWidth="1px">Actions</Th>
                )}
              </Tr>
            ))}
          </Thead>

          {/* Table Body */}
          <Tbody>
            {getRowModel().rows.map((row) => (
              <Tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <Td key={cell.id} p={isMobile ? 2 : 4}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Td>
                ))}
                {customActionsRenderer && (
                    <Td p={isMobile ? 2 : 4}>
                        {customActionsRenderer(row.original)}
                    </Td>
                )}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>

      {/* Pagination Controls */}
      <Flex justifyContent="space-between" alignItems="center" wrap="wrap" gap={2} p={2}>
        <Text fontSize="sm" color="gray.600">
          {getRowModel().rows.length > 0
            ? `Page ${getPageIndex() + 1} of ${getPageCount()}`
            : 'No results'}
        </Text>

        <Flex gap={2}>
          <Tooltip label="Previous Page">
            <IconButton
              aria-label="Previous page"
              onClick={() => setPageIndex(getPageIndex() - 1)}
              disabled={!getCanPreviousPage()}
              icon={<ChevronLeftIcon h={5} w={5} />}
              size="sm"
              variant="outline"
            />
          </Tooltip>
          <Tooltip label="Next Page">
            <IconButton
              aria-label="Next page"
              onClick={() => setPageIndex(getPageIndex() + 1)}
              disabled={!getCanNextPage()}
              icon={<ChevronRightIcon h={5} w={5} />}
              size="sm"
              variant="outline"
            />
          </Tooltip>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default DataTable;

// Re-exporting helper for usage within the component context
const flexRender = (
  content:
    | ((props: any) => React.ReactNode)
    | React.ReactNode
    | string
    | undefined,
  props: any
): React.ReactNode => {
  if (typeof content === 'function') {
    return content(props);
  }
  return content;
};
```