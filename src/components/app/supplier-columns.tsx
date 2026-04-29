"use client"

import { type ColumnDef } from "@tanstack/react-table"
import { Button } from "../ui/button"
import { Pencil, Trash2 } from "lucide-react"
import { Checkbox } from "../ui/checkbox"
import { ArrowUpDown } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

export type Supplier = {
  id: number
  supplier_name: string
  contact_name: string
  email?: string
  phone: number
  address: string
}


interface SupplierActions {
  onEdit: (supplier: Supplier) => void
  onDelete: (supplier: Supplier) => void
}

export const getSupplierColumns = ({
  onEdit,
  onDelete,
}: SupplierActions): ColumnDef<Supplier>[] => [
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
    accessorKey: "supplier_name",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Supplier Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    
    cell: ({ row }) => (
      <div className=" ">
        {row.getValue("supplier_name")}
      </div>
    ),
    filterFn: "includesString",
  },

  // ✅ Contact
  {
    accessorKey: "contact_name",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Contact
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("contact_name")}</div>,
    filterFn: "includesString",
  },

  // ✅ Email
  {
    accessorKey: "email",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Email
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("email") || "—"}</div>,
    filterFn: "includesString",
  },
  {
    accessorKey: "phone",
    header: ({ column}) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
      >
        Phone
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{row.getValue("phone") || "—"}</div>,
    filterFn: "includesString",
  },
  {
  accessorKey: "address", // lowercase, same as Supplier type
  header: ({ column}) => (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      className="-ml-4 h-8 cursor-pointer data-[state=open]:bg-slate-100 font-bold"
    >
      Address
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  ),
  cell: ({ row }) => <div>{row.getValue("address") || "—"}</div>,
  filterFn: "includesString",
},


  // ✅ Actions
  {
    id: "actions",
    header: "Actions",
    enableHiding: false,
    cell: ({ row }) => {
      const supplier = row.original

      return (
        <div className="flex gap-2">
          <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all hover:scale-110"
                    onClick={() => onEdit(supplier)}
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
                    onClick={() => onDelete(supplier)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={5}>
                  <p>Delete</p>
                </TooltipContent>
              </Tooltip>
        </div>
      )
    },
  },
]
