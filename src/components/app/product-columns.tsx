"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "../ui/button";
import { Pencil, Trash2, ArrowUpDown } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import type { ComponentType } from "react";

export type Product = {
  id: number;
  product_name: string;
  supplier_id: number;
  category_id: number;
  supplier_name?: string;
  category_name?: string;
  stock: number;
  price: number;
  description: string;
};

interface ProductActions {
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  extraActions?: {
    label: string;
    icon: ComponentType<{ className?: string }>;
    action: (product: Product) => void;
  }[];
}

export const getProductColumns = ({
  onEdit,
  onDelete,
  extraActions,
}: ProductActions): ColumnDef<Product>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },

  // ✅ Product Name
  {
    accessorKey: "product_name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer font-bold"
      >
        Product
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("product_name")}</div>,
    filterFn: "includesString",
  },

  // ✅ Supplier Name
  {
    accessorKey: "supplier_name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer font-bold"
      >
        Supplier
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("supplier_name") || "—"}</div>,
    filterFn: "includesString",
  },

  // ✅ Category
  {
    accessorKey: "category_name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer font-bold"
      >
        Category
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("category_name") || "—"}</div>,
    filterFn: "includesString",
  },

  // ✅ Price
  {
    accessorKey: "price",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer font-bold"
      >
        Price
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>${row.getValue("price")}</div>,
    filterFn: "includesString",
  },

  // ✅ Stock
  {
    accessorKey: "stock",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer font-bold"
      >
        Stock
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const stock = row.original.stock;
      return (
        <div
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
            stock > 5
              ? "bg-green-100 text-green-700"
              : stock >= 3
              ? "bg-amber-100 text-amber-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {stock}
        </div>
      );
    },
    filterFn: "includesString",
  },

  // ✅ Actions
  {
    id: "actions",
    header: "Actions",
    enableHiding: false,
    cell: ({ row }) => {
      const product = row.original;
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const userRole = storedUser?.role_name || "";

      return (
        <div className="flex gap-2">
          {userRole === "admin" && onEdit && onDelete ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all hover:scale-110"
                    onClick={() => onEdit(product)}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={5}>
                  <p>Edit</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all hover:scale-110"
                    onClick={() => onDelete(product)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={5}>
                  <p>Delete</p>
                </TooltipContent>
              </Tooltip>
            </>
          ) : (
            extraActions?.map((act, i) => (
              <button
                key={i}
                className="p-2 flex items-center justify-center cursor-pointer rounded-lg bg-green-100 text-green-600 hover:bg-green-100 transition-all hover:scale-110"
                onClick={() => act.action(product)}
              >
                <act.icon className="h-4 w-4 mr-1" />
                {act.label}
              </button>
            ))
          )}
        </div>
      );
    },
  },
];
