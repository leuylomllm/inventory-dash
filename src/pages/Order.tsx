"use client";

import { useEffect, useState } from "react";
import axiosApiV2 from "../axios";
import { DataTable } from "../components/ui/DataTable";
import { getOrderColumns, type Order } from "../components/app/order-column";
import { List } from "lucide-react";
import Loading from "../assets/Loading4.webm";

export default function OrderPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = storedUser?.role_name || ""; // "admin", "customer", "staff"
  const isAdmin = userRole === "admin";
  const [loading, setLoading] = useState(false);

  // === Fetch products ===
  const fetchOrders = async () => {
    setLoading(true);
    const MIN_LOADING_TIME = 1000; // 1 second
    const start = Date.now();
    try {
      const res = await axiosApiV2.get("webinven/data/order/list");
      setOrders(res.data.rows || []);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      const elapsed = Date.now() - start;
      const remaining = MIN_LOADING_TIME - elapsed;
      if (remaining > 0) {
        setTimeout(() => setLoading(false), remaining);
      } else {
        setLoading(false);
      }
    }
  };

  // === Load supplier and category dropdown data ===
  const fetchFormData = async () => {
    setLoading(true);
    const MIN_LOADING_TIME = 1000; // 1 second
    const start = Date.now();
    try {
      await axiosApiV2.post("webinven/data/order/formload");
    } catch (error) {
      console.error("Error loading form data:", error);
    } finally {
      const elapsed = Date.now() - start;
      const remaining = MIN_LOADING_TIME - elapsed;
      if (remaining > 0) {
        setTimeout(() => setLoading(false), remaining);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchOrders();
    if (isAdmin) fetchFormData(); // Only fetch form data if admin
  }, []);

  // === Handle submit ===

  const columns = getOrderColumns();
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px]">
            <video muted autoPlay loop className="w-24 h-24 sm:w-32 sm:h-32 mb-4">
              <source src={Loading} type="video/webm" />
            </video>
            <p className="text-gray-600 font-lato font-semibold text-base sm:text-lg">
              Loading orders...
            </p>
          </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
      <div className="space-y-6">
        <>
          {/* Admin Dialog */}

          {/* DataTable */}
          <DataTable
            columns={columns}
            data={orders}
            icon={List}
            searchKey="product_name"
            searchPlaceholder="Search order..."
            badge={{
              count: orders.length,
              label: orders.length === 1 ? "order" : "orders",
            }}
            className="w-full"
            showAddButton={false}
            onAddClick={() => {}}
          />
        </>
      </div>
    </div>
  );
}
