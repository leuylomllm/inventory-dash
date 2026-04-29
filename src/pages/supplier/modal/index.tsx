import { useEffect, useState } from "react";
import { Loader2, Truck, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

/* ─────────────────── types ─────────────────── */
export type SupplierFormData = {
  supplier_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: SupplierFormData | null;
  onSubmit: (data: SupplierFormData) => Promise<void>;
};

type Errors = Partial<Record<keyof SupplierFormData, string>>;

const EMPTY: SupplierFormData = {
  supplier_name: "",
  contact_name: "",
  email: "",
  phone: "",
  address: "",
};

/* ─────────────────── shared styles ─────────────────── */
const baseInput: React.CSSProperties = {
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

const errInput: React.CSSProperties = {
  ...baseInput,
  borderColor: "#E24B4A",
  boxShadow: "0 0 0 2px rgba(226,75,74,0.1)",
};

/* ─────────────────── field wrapper ─────────────────── */
function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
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
        {label}{" "}
        {required && <span style={{ color: "#E24B4A" }}>*</span>}
      </label>
      {children}
      {error && (
        <p style={{ fontSize: 11, color: "#E24B4A", margin: 0 }}>{error}</p>
      )}
    </div>
  );
}

/* ─────────────────── modal ─────────────────── */
export default function SupplierFormModal({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<SupplierFormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(initialData);

  /* sync form when initialData changes */
  useEffect(() => {
    if (open) {
      setForm(initialData ?? EMPTY);
      setErrors({});
    }
  }, [open, initialData]);

  /* ── validate ── */
  const validate = (): boolean => {
    const e: Errors = {};
    if (!form.supplier_name.trim())
      e.supplier_name = "Supplier name is required.";
    if (!form.contact_name.trim())
      e.contact_name = "Contact name is required.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email))
      e.email = "Enter a valid email address.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── submit ── */
  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setSubmitting(false);
    }
  };

  const set = (key: keyof SupplierFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm((p) => ({ ...p, [key]: e.target.value }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        style={{ padding: 0, overflow: "hidden", borderRadius: 14 }}
      >
        {/* Header */}
        <DialogHeader style={{ padding: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 18px",
              borderBottom: "1px solid #E8E9F0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: "rgba(108,99,255,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Truck size={14} color="#6C63FF" />
              </div>
              <DialogTitle
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#1A1B2E",
                  margin: 0,
                }}
              >
                {isEdit ? "Edit supplier" : "Add new supplier"}
              </DialogTitle>
            </div>

            <button
              onClick={() => onOpenChange(false)}
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                background: "#F6F7FB",
                border: "1px solid #E8E9F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#5A5D7A",
                flexShrink: 0,
              }}
            >
              <X size={13} />
            </button>
          </div>
        </DialogHeader>

        {/* Body */}
        <div
          style={{
            padding: "18px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {/* Supplier name — full width */}
          <Field label="Supplier name" required error={errors.supplier_name}>
            <input
              type="text"
              placeholder="e.g. Sony Corporation"
              value={form.supplier_name}
              style={errors.supplier_name ? errInput : baseInput}
              onChange={set("supplier_name")}
            />
          </Field>

          {/* Contact name + Phone — 2 col */}
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <Field label="Contact name" required error={errors.contact_name}>
              <input
                type="text"
                placeholder="Full name"
                value={form.contact_name}
                style={errors.contact_name ? errInput : baseInput}
                onChange={set("contact_name")}
              />
            </Field>

            <Field label="Phone" error={errors.phone}>
              <input
                type="tel"
                placeholder="+1 555 000 0000"
                value={form.phone}
                style={errors.phone ? errInput : baseInput}
                onChange={set("phone")}
              />
            </Field>
          </div>

          {/* Email — full width */}
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              placeholder="contact@supplier.com"
              value={form.email}
              style={errors.email ? errInput : baseInput}
              onChange={set("email")}
            />
          </Field>

          {/* Address — full width */}
          <Field label="Address" error={errors.address}>
            <input
              type="text"
              placeholder="Street, City, Country"
              value={form.address}
              style={errors.address ? errInput : baseInput}
              onChange={set("address")}
            />
          </Field>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: "14px 18px",
            borderTop: "1px solid #E8E9F0",
          }}
        >
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              flex: 1,
              padding: "9px",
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
            {submitting && (
              <Loader2
                size={13}
                style={{ animation: "spin 1s linear infinite" }}
              />
            )}
            {submitting
              ? isEdit
                ? "Updating..."
                : "Saving..."
              : isEdit
              ? "Update supplier"
              : "Save supplier"}
          </button>

          <button
            onClick={() => onOpenChange(false)}
            style={{
              flex: 1,
              padding: "9px",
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

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </DialogContent>
    </Dialog>
  );
}