"use client";

import { useEffect, useState } from "react";
import axiosApiV2 from "../../axios";
import { DataTable } from "../../components/ui/DataTable";
import { getSupplierColumns, type Supplier } from "../../components/app/supplier-columns";
import { List } from "lucide-react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import Loading from "../../assets/Loading4.webm";
import SupplierFormModal, { type SupplierFormData } from "./modal/index";

/* ─────────────────── stat card ─────────────────── */
type StatProps = {
  label: string;
  value: string | number;
  badge?: string;
  badgeBg?: string;
  badgeColor?: string;
};

function StatCard({
  label,
  value,
  badge,
  badgeBg = "#EEEDFE",
  badgeColor = "#3C3489",
}: StatProps) {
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
  );
}

/* ─────────────────── page ─────────────────── */
export default function SupplierPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [editSupplier, setEditSupplier] = useState<Supplier | null>(null);
  const [open, setOpen] = useState(false);

  /* ── fetch ── */
  const fetchSuppliers = async () => {
    setLoading(true);
    const start = Date.now();
    try {
      const res = await axiosApiV2.get("webinven/data/supplier/list");
      setSuppliers(res.data.rows || []);
    } catch (err) {
      console.error(err);
    } finally {
      const wait = Math.max(0, 1000 - (Date.now() - start));
      setTimeout(() => setLoading(false), wait);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  /* ── save (create / update) ── */
  const handleSaveSupplier = async (data: SupplierFormData) => {
    try {
      if (editSupplier) {
        await axiosApiV2.put(`webinven/data/supplier/${editSupplier.id}`, data);
        toast.success("Supplier updated successfully");
      } else {
        await axiosApiV2.post("webinven/data/supplier", data);
        toast.success("Supplier created successfully");
      }
      fetchSuppliers();
      setOpen(false);
      setEditSupplier(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save supplier");
    }
  };

  /* ── edit ── */
  const handleEdit = (supplier: Supplier) => {
    setEditSupplier(supplier);
    setOpen(true);
  };

  /* ── delete ── */
  const handleDelete = async (supplier: Supplier) => {
    const result = await Swal.fire({
      title: "Delete supplier?",
      text: `"${supplier.supplier_name}" will be permanently removed.`,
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
      await axiosApiV2.delete(`webinven/data/supplier/delete/${supplier.id}`);
      toast.success("Supplier deleted successfully");
      fetchSuppliers();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete supplier");
    }
  };

  const columns = getSupplierColumns({ onEdit: handleEdit, onDelete: handleDelete });

  /* ── derived stats ── */
  const totalSuppliers = suppliers.length;
  const latestSupplier = suppliers.at(-1)?.supplier_name ?? "—";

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
          Loading suppliers...
        </p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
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
            label="Total suppliers"
            value={totalSuppliers}
            badge="Active"
            badgeBg="#EEEDFE"
            badgeColor="#3C3489"
          />
          <StatCard
            label="Top supplier"
            value={suppliers[0]?.supplier_name ?? "—"}
            badge="Most products"
            badgeBg="#E1F5EE"
            badgeColor="#0F6E56"
          />
          <StatCard
            label="Recently added"
            value={latestSupplier}
            badge="Latest"
            badgeBg="#FAEEDA"
            badgeColor="#633806"
          />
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
            data={suppliers}
            icon={List}
            searchKey="supplier_name"
            searchPlaceholder="Search suppliers..."
            badge={{
              count: suppliers.length,
              label: suppliers.length === 1 ? "supplier" : "suppliers",
            }}
            className="w-full"
            onAddClick={() => {
              setEditSupplier(null);
              setOpen(true);
            }}
          />
        </div>

        {/* ── Modal ── */}
        <SupplierFormModal
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) setEditSupplier(null);
          }}
          initialData={
            editSupplier
              ? {
                  supplier_name: editSupplier.supplier_name,
                  contact_name: editSupplier.contact_name,
                  email: editSupplier.email ?? "",
                  phone:
                    editSupplier.phone != null ? String(editSupplier.phone) : "",
                  address: editSupplier.address ?? "",
                }
              : null
          }
          onSubmit={handleSaveSupplier}
        />
      </div>
    </>
  );
}