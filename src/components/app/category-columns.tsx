"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
export type Category = {
  id: number;
  category_name: string;
  description: string;
};

interface CategoryActions {
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export const getCategoryColumns = ({
  onEdit,
  onDelete,
}: CategoryActions): ColumnDef<Category>[] => [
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
  {
      accessorKey: "category_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 h-8 cursor-pointer font-bold"
        >
          Category Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div>{row.getValue("category_name")}</div>,
      filterFn: "includesString",
    },
  

  // ✅ Description
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <div className="text-slate-600">{row.getValue("description") || "—"}</div>
    ),
  },

  // ✅ Actions (only Edit & Delete)
  {
    id: "actions",
    header: "Actions",
    enableHiding: false,
    cell: ({ row }) => {
      const category = row.original;

      return (
        <div className="flex gap-2 items-center ">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all hover:scale-110"
                onClick={() => onEdit(category)}
              >
                <Pencil className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Edit</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all hover:scale-110"
                onClick={() => onDelete(category)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </div>
      );
    },
  },
];
