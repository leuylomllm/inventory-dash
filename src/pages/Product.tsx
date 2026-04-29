"use client";

import { useEffect, useState } from "react";
import axiosApiV2 from "../axios";
import { DataTable } from "../components/ui/DataTable";
import Loading from "../assets/Loading4.webm";
import { getProductColumns, type Product } from "../components/app/product-columns";
import { List, Plus, Package, AlertTriangle, Tag, DollarSign } from "lucide-react";
import Swal from "sweetalert2";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { toast } from "react-toastify";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import ProductCustomerPage from "./ProductCustomerPage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

/* ─────────────────── types ─────────────────── */
type Supplier = { id: number; supplier_name: string };
type Category = { id: number; category_name: string };

type FormState = {
  product_name: string;
  supplier_id: string;
  category_id: string;
  stock: string;
  price: string;
  description: string;
};

const EMPTY_FORM: FormState = {
  product_name: "",
  supplier_id: "",
  category_id: "",
  stock: "",
  price: "",
  description: "",
};

/* ─────────────────── stat card ─────────────────── */
type StatCardProps = {
  icon: React.ElementType;
  label: string;
  value: string | number;
  badge?: string;
  badgeColor?: "green" | "amber" | "blue" | "red";
};

const BADGE_STYLES: Record<string, React.CSSProperties> = {
  green: { background: "rgba(34,197,94,0.1)", color: "#16A34A" },
  amber: { background: "rgba(245,158,11,0.1)", color: "#D97706" },
  blue: { background: "rgba(59,130,246,0.08)", color: "#2563EB" },
  red: { background: "rgba(239,68,68,0.08)", color: "#DC2626" },
};

function StatCard({ icon: Icon, label, value, badge, badgeColor = "green" }: StatCardProps) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E8E9F0",
        borderRadius: 12,
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "#5A5D7A",
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: "rgba(108,99,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon size={14} color="#6C63FF" />
        </div>
      </div>
      <div
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 22,
          fontWeight: 700,
          color: "#1A1B2E",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      {badge && (
        <span
          style={{
            display: "inline-block",
            fontSize: 10,
            fontWeight: 600,
            padding: "3px 8px",
            borderRadius: 20,
            width: "fit-content",
            ...BADGE_STYLES[badgeColor],
          }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

/* ─────────────────── form field ─────────────────── */
function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <Label
        style={{
          fontSize: 10,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "#5A5D7A",
        }}
      >
        {label}
      </Label>
      {children}
      {error && (
        <p style={{ fontSize: 11, color: "#EF4444", margin: 0 }}>{error}</p>
      )}
    </div>
  );
}

/* ─────────────────── shared input style ─────────────────── */
const inputStyle: React.CSSProperties = {
  background: "#F6F7FB",
  border: "1px solid #E8E9F0",
  borderRadius: 8,
  padding: "8px 11px",
  fontSize: 13,
  color: "#1A1B2E",
  fontFamily: "'DM Sans', sans-serif",
  width: "100%",
  outline: "none",
};

const inputErrorStyle: React.CSSProperties = {
  ...inputStyle,
  borderColor: "#EF4444",
};

/* ─────────────────── main page ─────────────────── */
export default function ProductPage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole: string = storedUser?.role_name || "";
  const isAdmin = userRole === "admin";

  /* derived stats */
  const lowStock = products.filter((p) => Number(p.stock) < 10).length;
  const totalValue = products.reduce((acc, p) => acc + Number(p.price) * Number(p.stock), 0);

  /* ── fetch ── */
  const fetchProducts = async () => {
    setLoading(true);
    const start = Date.now();
    try {
      const res = await axiosApiV2.get("webinven/data/product/list");
      setProducts(res.data.rows || []);
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      const elapsed = Date.now() - start;
      const wait = Math.max(0, 1000 - elapsed);
      setTimeout(() => setLoading(false), wait);
    }
  };

  const fetchFormData = async () => {
    try {
      const res = await axiosApiV2.post("webinven/data/product/formload");
      setSuppliers(res.data.rows.suppliers || []);
      setCategories(res.data.rows.categories || []);
    } catch (err) {
      console.error("Error loading form data:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    if (isAdmin) fetchFormData();
  }, [isAdmin]);

  /* ── validate ── */
  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.product_name.trim()) e.product_name = "Product name is required";
    if (!form.supplier_id) e.supplier_id = "Supplier is required";
    if (!form.category_id) e.category_id = "Category is required";
    if (!form.stock.trim()) e.stock = "Stock is required";
    if (!form.price.trim()) e.price = "Price is required";
    if (!form.description.trim()) e.description = "Description is required";
    return e;
  };

  /* ── submit ── */
  const handleSubmit = async () => {
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      if (editProduct) {
        await axiosApiV2.put(`webinven/data/product/${editProduct.id}`, form);
        toast.success("Product updated successfully");
      } else {
        await axiosApiV2.post("webinven/data/product", form);
        toast.success("Product created successfully");
      }
      resetDialog();
      fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);
      toast.error("Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  const resetDialog = () => {
    setForm(EMPTY_FORM);
    setEditProduct(null);
    setErrors({});
    setOpen(false);
  };

  /* ── edit ── */
  const handleEdit = (product: Product) => {
    setForm({
      product_name: product.product_name || "",
      supplier_id: product.supplier_id ? String(product.supplier_id) : "",
      category_id: product.category_id ? String(product.category_id) : "",
      stock: String(product.stock || ""),
      price: String(product.price || ""),
      description: product.description || "",
    });
    setEditProduct(product);
    setErrors({});
    setOpen(true);
  };

  /* ── delete ── */
  const handleDelete = async (product: Product) => {
    const result = await Swal.fire({
      title: "Delete product?",
      text: `"${product.product_name}" will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        confirmButton: "inven-btn inven-btn-red inven-btn-medium",
        cancelButton: "inven-btn inven-btn-dark inven-btn-medium ml-2",
      },
    });
    if (!result.isConfirmed) return;

    try {
      await axiosApiV2.delete(`webinven/data/product/delete/${product.id}`);
      toast.success("Product deleted successfully");
      fetchProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
      toast.error("Failed to delete product");
    }
  };

  const columns = getProductColumns({
    onEdit: isAdmin ? handleEdit : undefined,
    onDelete: isAdmin ? handleDelete : undefined,
  });

  /* ── loading screen ── */
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
          gap: 12,
        }}
      >
        <video muted autoPlay loop style={{ width: 96, height: 96 }}>
          <source src={Loading} type="video/webm" />
        </video>
        <p style={{ color: "#5A5D7A", fontWeight: 600, fontSize: 15 }}>
          Loading products...
        </p>
      </div>
    );
  }

  /* ── customer view ── */
  if (!isAdmin) {
    return (
      <div style={{ padding: "24px" }}>
        <ProductCustomerPage />
      </div>
    );
  }

  /* ── admin view ── */
  return (
    <>
      {/* Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
      `}</style>

      <div
        style={{
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          fontFamily: "'DM Sans', sans-serif",
          minHeight: "100%",
          background: "#F6F7FB",
        }}
      >
        {/* Stats row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 10,
          }}
        >
          <StatCard
            icon={Package}
            label="Total Products"
            value={products.length}
            badge="▲ Active inventory"
            badgeColor="blue"
          />
          <StatCard
            icon={AlertTriangle}
            label="Low Stock"
            value={lowStock}
            badge={lowStock > 0 ? "Needs restock" : "All good"}
            badgeColor={lowStock > 0 ? "amber" : "green"}
          />
          <StatCard
            icon={Tag}
            label="Categories"
            value={categories.length}
            badge="Active"
            badgeColor="blue"
          />
          <StatCard
            icon={DollarSign}
            label="Total Value"
            value={`$${(totalValue / 1000).toFixed(1)}k`}
            badge="Inventory worth"
            badgeColor="green"
          />
        </div>

        {/* Dialog */}
        <Dialog open={open} onOpenChange={(v) => { if (!v) resetDialog(); else setOpen(true); }}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#1A1B2E",
                }}
              >
                {editProduct ? "Edit Product" : "Add New Product"}
              </DialogTitle>
            </DialogHeader>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}>
              {/* Product name */}
              <FormField label="Product Name" error={errors.product_name}>
                <input
                  value={form.product_name}
                  onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                  style={errors.product_name ? inputErrorStyle : inputStyle}
                  placeholder="e.g. Wireless Headphones"
                />
              </FormField>

              {/* Category + Supplier row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <FormField label="Category" error={errors.category_id}>
                  <Select
                    value={form.category_id}
                    onValueChange={(v) => setForm((p) => ({ ...p, category_id: v }))}
                  >
                    <SelectTrigger
                      style={errors.category_id ? inputErrorStyle : inputStyle}
                      className="cursor-pointer"
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.category_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <FormField label="Supplier" error={errors.supplier_id}>
                  <Select
                    value={form.supplier_id}
                    onValueChange={(v) => setForm((p) => ({ ...p, supplier_id: v }))}
                  >
                    <SelectTrigger
                      style={errors.supplier_id ? inputErrorStyle : inputStyle}
                      className="cursor-pointer"
                    >
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.supplier_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              {/* Stock + Price row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <FormField label="Stock" error={errors.stock}>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    style={errors.stock ? inputErrorStyle : inputStyle}
                    placeholder="0"
                  />
                </FormField>

                <FormField label="Price ($)" error={errors.price}>
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    style={errors.price ? inputErrorStyle : inputStyle}
                    placeholder="0.00"
                  />
                </FormField>
              </div>

              {/* Description */}
              <FormField label="Description" error={errors.description}>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={errors.description ? { ...inputErrorStyle, height: 80, resize: "none" } : { ...inputStyle, height: 80, resize: "none" }}
                  placeholder="Short product description..."
                />
              </FormField>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: 8,
                    border: "none",
                    background: "#6C63FF",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: loading ? "not-allowed" : "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  <Plus size={14} />
                  {loading ? "Saving..." : editProduct ? "Update Product" : "Save Product"}
                </button>
                <button
                  onClick={resetDialog}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: 8,
                    border: "1px solid #E8E9F0",
                    background: "#F6F7FB",
                    color: "#5A5D7A",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Data Table */}
        <div
          style={{
            background: "#fff",
            border: "1px solid #E8E9F0",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          <DataTable
            columns={columns}
            data={products}
            icon={List}
            searchKey="product_name"
            searchPlaceholder="Search products..."
            badge={{
              count: products.length,
              label: products.length === 1 ? "product" : "products",
            }}
            className="w-full"
            onAddClick={() => {
              setForm(EMPTY_FORM);
              setEditProduct(null);
              setErrors({});
              setOpen(true);
            }}
          />
        </div>
      </div>
    </>
  );
}