import { useEffect, useState } from "react"
import axiosApiV2 from "../../axios"
import { DataTable } from "../../components/ui/DataTable"
import Loading from "../../assets/Loading4.webm"
import { getCategoryColumns, type Category } from "../../components/app/category-columns"
import { List, FolderOpen, Loader2, X } from "lucide-react"
import Swal from "sweetalert2"
import { toast } from "react-toastify"

/* ─────────────────── types ─────────────────── */
type Form = { category_name: string; description: string }
type Errors = Partial<Record<keyof Form, string>>

/* ─────────────────── shared styles ─────────────────── */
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
}

const inputErrorStyle: React.CSSProperties = {
  ...inputStyle,
  borderColor: "#E24B4A",
  boxShadow: "0 0 0 2px rgba(226,75,74,0.1)",
}

/* ─────────────────── stat card ─────────────────── */
type StatProps = {
  label: string
  value: string | number
  badge?: string
  badgeBg?: string
  badgeColor?: string
}

function StatCard({ label, value, badge, badgeBg = "#EEEDFE", badgeColor = "#3C3489" }: StatProps) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E8E9F0",
        borderRadius: 10,
        padding: "12px 14px",
      }}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "#5A5D7A",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 18,
          fontWeight: 700,
          color: "#1A1B2E",
          marginTop: 4,
          lineHeight: 1,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {value}
      </div>
      {badge && (
        <div
          style={{
            display: "inline-block",
            fontSize: 10,
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: 20,
            marginTop: 6,
            background: badgeBg,
            color: badgeColor,
          }}
        >
          {badge}
        </div>
      )}
    </div>
  )
}

/* ─────────────────── main page ─────────────────── */
const EMPTY_FORM: Form = { category_name: "", description: "" }
const DESC_MAX = 200
const NAME_MAX = 50

export default function CategoryPage() {
  const [form, setForm] = useState<Form>(EMPTY_FORM)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editCategory, setEditCategory] = useState<Category | null>(null)
  const [errors, setErrors] = useState<Errors>({})

  /* ── fetch ── */
  const fetchCategories = async () => {
    setLoading(true)
    const start = Date.now()
    try {
      const res = await axiosApiV2.get("webinven/data/category/list")
      setCategories(res.data.rows || [])
    } catch (err) {
      console.error("Error loading categories:", err)
    } finally {
      const wait = Math.max(0, 1000 - (Date.now() - start))
      setTimeout(() => setLoading(false), wait)
    }
  }

  useEffect(() => { fetchCategories() }, [])

  /* ── validate ── */
  const validate = (): boolean => {
    const e: Errors = {}
    if (!form.category_name.trim()) {
      e.category_name = "Category name is required."
    } else if (form.category_name.length > NAME_MAX) {
      e.category_name = `Name must be under ${NAME_MAX} characters.`
    }
    if (form.description.length > DESC_MAX) {
      e.description = `Description must be under ${DESC_MAX} characters.`
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  /* ── submit ── */
  const handleSubmit = async () => {
    if (!validate()) return
    setSubmitting(true)
    try {
      if (editCategory) {
        await axiosApiV2.put(`webinven/data/category/${editCategory.id}`, form)
        toast.success("Category updated")
      } else {
        await axiosApiV2.post("webinven/data/category", form)
        toast.success("Category created successfully")
      }
      resetForm()
      fetchCategories()
    } catch (err) {
      console.error("Error saving category:", err)
      toast.error("Failed to save category")
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditCategory(null)
    setErrors({})
  }

  /* ── edit ── */
  const handleEdit = (category: Category) => {
    setForm({
      category_name: category.category_name,
      description: category.description,
    })
    setEditCategory(category)
    setErrors({})
  }

  /* ── delete ── */
  const handleDelete = async (category: Category) => {
    const result = await Swal.fire({
      title: "Delete category?",
      text: `"${category.category_name}" will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        confirmButton: "inven-btn inven-btn-red inven-btn-medium",
        cancelButton: "inven-btn inven-btn-dark inven-btn-medium ml-2",
      },
    })
    if (!result.isConfirmed) return
    try {
      await axiosApiV2.delete(`webinven/data/category/delete/${category.id}`)
      toast.success("Category deleted")
      fetchCategories()
    } catch (err) {
      console.error("Error deleting category:", err)
      toast.error("Failed to delete category")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !submitting) handleSubmit()
  }

  const columns = getCategoryColumns({ onEdit: handleEdit, onDelete: handleDelete })

  /* ── derived stats ── */
  const totalCategories = categories.length
  const mostPopular = categories.length > 0 ? categories[0]?.category_name ?? "—" : "—"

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
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <video muted autoPlay loop style={{ width: 96, height: 96 }}>
          <source src={Loading} type="video/webm" />
        </video>
        <p style={{ color: "#5A5D7A", fontWeight: 600, fontSize: 15 }}>
          Loading categories...
        </p>
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
        .cat-page-input:focus {
          border-color: #6C63FF !important;
          box-shadow: 0 0 0 2px rgba(108,99,255,0.12) !important;
        }
        .cat-page-btn-add:hover { background: #5A52E0 !important; }
        .cat-page-btn-cancel:hover { background: #EEEDF0 !important; }
      `}</style>

      <div
        style={{
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          fontFamily: "'DM Sans', sans-serif",
          background: "#F6F7FB",
          minHeight: "100%",
        }}
      >
        {/* ── Stats row ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 10,
          }}
        >
          <StatCard
            label="Total categories"
            value={totalCategories}
            badge="Active"
            badgeBg="#EEEDFE"
            badgeColor="#3C3489"
          />
          <StatCard
            label="Most products"
            value={mostPopular}
            badge="Top category"
            badgeBg="#E1F5EE"
            badgeColor="#0F6E56"
          />
          <StatCard
            label="Recently added"
            value={editCategory ? editCategory.category_name : categories.at(-1)?.category_name ?? "—"}
            badge="Latest"
            badgeBg="#FAEEDA"
            badgeColor="#633806"
          />
        </div>

        {/* ── Main grid ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "264px minmax(0, 1fr)",
            gap: 14,
            alignItems: "start",
          }}
        >
          {/* ── Form panel ── */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #E8E9F0",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "14px 16px",
                borderBottom: "1px solid #E8E9F0",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "rgba(108,99,255,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <FolderOpen size={14} color="#6C63FF" />
              </div>
              <span
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#1A1B2E",
                }}
              >
                {editCategory ? "Edit category" : "Add new category"}
              </span>
            </div>

            {/* Body */}
            <div
              style={{
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {/* Category name */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "#5A5D7A",
                  }}
                >
                  Category name <span style={{ color: "#E24B4A" }}>*</span>
                </label>
                <input
                  className="cat-page-input"
                  type="text"
                  placeholder="e.g. Electronics, Furniture"
                  value={form.category_name}
                  maxLength={NAME_MAX}
                  style={errors.category_name ? inputErrorStyle : inputStyle}
                  onChange={(e) => {
                    setForm({ ...form, category_name: e.target.value })
                    if (errors.category_name)
                      setErrors((p) => ({ ...p, category_name: undefined }))
                  }}
                  onKeyDown={handleKeyDown}
                />
                {errors.category_name && (
                  <p style={{ fontSize: 11, color: "#E24B4A", margin: 0 }}>
                    {errors.category_name}
                  </p>
                )}
              </div>

              {/* Description */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "#5A5D7A",
                  }}
                >
                  Description
                </label>
                <textarea
                  className="cat-page-input"
                  placeholder="Brief description of this category..."
                  value={form.description}
                  maxLength={DESC_MAX}
                  style={{
                    ...(errors.description ? inputErrorStyle : inputStyle),
                    height: 80,
                    resize: "none",
                  }}
                  onChange={(e) => {
                    setForm({ ...form, description: e.target.value })
                    if (errors.description)
                      setErrors((p) => ({ ...p, description: undefined }))
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  {errors.description ? (
                    <p style={{ fontSize: 11, color: "#E24B4A", margin: 0 }}>
                      {errors.description}
                    </p>
                  ) : (
                    <span />
                  )}
                  <span style={{ fontSize: 10, color: "#8B8FA8" }}>
                    {form.description.length} / {DESC_MAX}
                  </span>
                </div>
              </div>

              {/* Submit button */}
              <button
                className="cat-page-btn-add"
                onClick={handleSubmit}
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: 8,
                  border: "none",
                  background: "#6C63FF",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: submitting ? "not-allowed" : "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  opacity: submitting ? 0.7 : 1,
                  transition: "background 0.15s",
                }}
              >
                {submitting ? (
                  <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                ) : null}
                {submitting
                  ? editCategory
                    ? "Updating..."
                    : "Saving..."
                  : editCategory
                  ? "Update category"
                  : "Add category"}
              </button>

              {/* Cancel edit */}
              {editCategory && (
                <button
                  className="cat-page-btn-cancel"
                  onClick={resetForm}
                  style={{
                    width: "100%",
                    padding: "9px",
                    borderRadius: 8,
                    border: "1px solid #E8E9F0",
                    background: "#F6F7FB",
                    color: "#5A5D7A",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    transition: "background 0.15s",
                  }}
                >
                  <X size={13} />
                  Cancel edit
                </button>
              )}
            </div>
          </div>

          {/* ── Data table ── */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #E8E9F0",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <DataTable
              columns={columns}
              data={categories}
              icon={List}
              searchKey="category_name"
              searchPlaceholder="Search categories..."
              badge={{
                count: categories.length,
                label: categories.length === 1 ? "category" : "categories",
              }}
              className="w-full"
              showAddButton={false}
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  )
}