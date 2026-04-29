"use client";

import * as React from "react";
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronDown, List, Plus, Search } from "lucide-react";
import Swal from "sweetalert2";

import { Button } from "../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  title?: string;
  showAddButton?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  searchKey?: string;
  searchPlaceholder?: string;
  badge?: {
    count: number;
    label: string;
  };
  className?: string;
  onAddClick?: () => void;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  title,
  showAddButton = true,
  icon: Icon,
  searchKey,
  searchPlaceholder = "Search...",
  badge,
  className = "",
  onAddClick,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [columnVisibility, setColumnVisibility] = React.useState<
    Record<string, boolean>
  >({});
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { sorting, globalFilter, columnVisibility },
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
  });

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleColumnVisibility = (id: string, value: boolean) => {
    const newVisibility = { ...columnVisibility, [id]: value };
    setColumnVisibility(newVisibility);
    table.getColumn(id)?.toggleVisibility(value);
  };

    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = storedUser?.role_name || ""; // "admin", "customer", "staff"
  const isAdmin = userRole === "admin";


  const hideableColumns = table
    .getAllLeafColumns()
    .filter((col) => col.getCanHide());

  return (
    <Card
      className={`border-0 transition-shadow duration-300  ${className}`}
    >
      {title && (
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {Icon && <Icon className="w-5 h-5 text-blue-600" />}
              <CardTitle className="text-lg font-semibold text-slate-800">
                {title}
              </CardTitle>
            </div>
            {badge && (
              <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                {badge.count} {badge.label}
              </div>
            )}
          </div>
        </CardHeader>
      )}

      <CardContent className="">
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col flex-wrap md:flex-row items-center justify-between gap-2">
            {searchKey && (
              <div className="w-full md:w-1/3">
                 <InputGroup>
                  <InputGroupInput placeholder={searchPlaceholder} value={globalFilter ?? ""} onChange={(event) => setGlobalFilter(event.target.value)} />
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>

                </InputGroup>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 items-center ">
              {/* Add New Button */}
              {isAdmin && showAddButton && (
                <button
                  className="p-2 rounded-lg flex text-sm font-semibold items-center gap-2 cursor-pointer bg-green-50 text-green-600 hover:bg-green-100 transition-all hover:scale-110"
                  onClick={onAddClick}
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              )}

              {/* Export Button */}
              {isAdmin && (
              <button
                className="p-2 rounded-lg flex text-sm font-semibold items-center gap-2 cursor-pointer bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all hover:scale-110"
                onClick={() =>
                  Swal.fire(
                    "Export",
                    "Export functionality coming soon!",
                    "info"
                  )
                }
              >
                <List className="w-4 h-4" /> Export
              </button>
              )}

              {/* Show/Hide Columns Dropdown Trigger */}
              <div className="relative" ref={dropdownRef}>
                <button
                  className="px-4 py-2 rounded-lg flex text-sm font-semibold items-center gap-2 cursor-pointer bg-gray-800 text-gray-100 hover:bg-gray-700 transition-all hover:scale-110"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  Show/Hide Columns
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Tooltip-style Dropdown */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-sm shadow-lg overflow-hidden z-50 animate-tooltip">
                    {/* Optional arrow */}
                   

                    {hideableColumns.map((col) => (
                      <label
                        key={col.id}
                        className="flex items-center gap-2 px-4 py-3 cursor-pointer hover:bg-blue-50 transition-colors text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={col.getIsVisible()}
                          onChange={(e) =>
                            toggleColumnVisibility(col.id, e.target.checked)
                          }
                          className="w-4 h-4 accent-blue-500 rounded"
                        />
                        <span className="capitalize">{col.id}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-slate-50">
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="font-semibold text-slate-700"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="hover:bg-blue-50/50 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-slate-500"
                    >
                      No results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-600" />
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="border-slate-200"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="border-slate-200"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </CardContent>

      {/* Dropdown Animation */}
      <style>{`
        @keyframes tooltip-fade {
        from {
          opacity: 0;
          transform: translateY(-6px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .animate-tooltip {
        animation: tooltip-fade 0.2s ease-out forwards;
      }
      `}</style>
    </Card>
  );
}
