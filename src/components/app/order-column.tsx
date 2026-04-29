"use client"

import { type ColumnDef } from "@tanstack/react-table"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { ArrowUpDown } from "lucide-react"

export type Order = {
  id: number;
  product_name: string;
  quantity: number;
  total: number;
  category_name: string;
  created_at: string;
};

const formatDate = (value: string | Date | null | undefined) => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
};

export const getOrderColumns = (): ColumnDef<Order>[] => [
  // ✅ Checkbox column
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

  // ✅ Supplier Name
  {
    accessorKey: "product_name",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Product Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    
    cell: ({ row }) => (
      <div className=" ">
        {row.getValue("product_name")}
      </div>
    ),
    filterFn: "includesString",
  },
  {
    accessorKey: "category_name",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Category
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("category_name")}</div>,
    filterFn: "includesString",
  },
  // ✅ Contact
  {
    accessorKey: "quantity",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Quantity
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("quantity")}</div>,
    filterFn: "includesString",
  },

  // ✅ Email
  {
    accessorKey: "total",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Total ($)
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("total") || "—"}</div>,
    filterFn: "includesString",
  },
  {
    accessorKey: "created_at",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Date
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{formatDate(row.getValue("created_at") as string)}</div>,
    filterFn: "includesString",
  },


  // ✅ Actions
//   {
//     id: "actions",
//     header: "Actions",
//     enableHiding: false,
//     cell: ({ row }) => {
//       const supplier = row.original

//       return (
//         <div className="flex gap-2">
//           <Button
//             size="sm"
//             variant="outline"
//             className="inven-btn-small bg-amber-500 hover:bg-amber-50 text-white cursor-pointer outline-none"
//             onClick={() => onEdit(supplier)}
//           >
//             <Pencil className="h-4 w-4" />
//           </Button>

//           <Button
//             size="sm"
//             variant="outline"
//             className="inven-btn-small bg-red-500 hover:bg-red-50 text-white cursor-pointer outline-none"
//             onClick={() => onDelete(supplier)}
//           >
//             <Trash2 className="h-4 w-4" />
//           </Button>
//         </div>
//       )
//     },
//   },
]
