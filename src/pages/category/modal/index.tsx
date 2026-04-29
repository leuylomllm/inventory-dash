"use client";

import { useState } from "react";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Label } from "../../../components/ui/label";
import { Textarea } from "../../../components/ui/textarea";
import { toast } from "react-toastify";
import axiosApiV2 from "../../../axios";

interface CategoryFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (newCategory: { id: number; name: string }) => void; // SmartSelect expects `id` & `name`
}

interface CategoryFormData {
  category_name: string;
  description?: string;
}

export default function CategoryFormModal({
  open,
  onOpenChange,
  onSubmit,
}: CategoryFormModalProps) {
  const [form, setForm] = useState<CategoryFormData>({
    category_name: "",
    description: "",
  });
  const [errors, setErrors] = useState<{
    category_name?: string;
    description?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  // ✅ Validation
  const validateForm = () => {
    const newErrors: typeof errors = {};
    if (!form.category_name.trim()) {
      newErrors.category_name = "Category name is required.";
    } else if (form.category_name.length > 50) {
      newErrors.category_name =
        "Category name must be less than 50 characters.";
    }

    if (form.description && form.description.length > 200) {
      newErrors.description = "Description must be less than 200 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ Submit
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await axiosApiV2.post("webinven/data/category", form);
      console.log("Category POST response:", res.data);

      // Notify SmartSelect with proper data
      onSubmit?.({
        id: res.data.insertId, // New category ID from database
        name: form.category_name, // Name from the form input
      });

      toast.success("Category added successfully");
      resetForm();
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save category:", error);
      toast.error("Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ category_name: "", description: "" });
    setErrors({});
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) resetForm();
      }}
    >
      <DialogContent className="sm:max-w-md z-[10005]">
        <DialogHeader>
          <DialogTitle>Add New Category</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="category_name">Category Name</Label>
            <Input
              id="category_name"
              value={form.category_name}
              onChange={(e) =>
                setForm({ ...form, category_name: e.target.value })
              }
              placeholder="Enter category name"
              className={errors.category_name ? "border-red-500" : ""}
            />
            {errors.category_name && (
              <p className="text-xs text-red-500">{errors.category_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Enter description"
              className={errors.description ? "border-red-500" : ""}
            />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description}</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              resetForm();
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
