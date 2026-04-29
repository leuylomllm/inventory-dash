import { useEffect, useState } from "react";
import axiosApiV2 from "../axios";
import { useAuth } from "../context/AuthContext";

// ── tiny inline icons ───────────────────────────────────────────────────────
const IconGrid = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
    <rect x="2" y="2" width="5" height="5" rx="1" fill="#378ADD" />
    <rect x="9" y="2" width="5" height="5" rx="1" fill="#378ADD" />
    <rect x="2" y="9" width="5" height="5" rx="1" fill="#378ADD" />
    <rect x="9" y="9" width="5" height="5" rx="1" fill="#378ADD" />
  </svg>
);
const IconTrend = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
    <polyline points="2,11 6,6 10,9 14,3" stroke="#1D9E75" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconAlert = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="#BA7517" strokeWidth="1.5" />
    <line x1="8" y1="5" x2="8" y2="8.5" stroke="#BA7517" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="8" cy="11" r=".8" fill="#BA7517" />
  </svg>
);
const IconDollar = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="#7F77DD" strokeWidth="1.5" />
    <line x1="8" y1="4" x2="8" y2="12" stroke="#7F77DD" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="5.5" y1="6" x2="10.5" y2="6" stroke="#7F77DD" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="5.5" y1="10" x2="10.5" y2="10" stroke="#7F77DD" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ── types ───────────────────────────────────────────────────────────────────
interface StockItem {
  id: number;
  name: string;
  category_name: string;
  stock?: number;
}

interface DashboardData {
  totalProduct: number;
  totalStock: number;
  OrdersToday: number;
  revenue: number;
  outOfStock: StockItem[];
  lowStock: StockItem[];
  highestStockProduct: string | null;
  highestStockCategory: string | null;
  highestStock: number | null;
}

// ── StatCard ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  accent: string;
  icon: React.ReactNode;
}

const StatCard = ({ label, value, sub, accent, icon }: StatCardProps) => (
  <div className="relative bg-white rounded-xl p-4 overflow-hidden border border-slate-200 shadow-sm">
    <div className="absolute left-0 top-0 w-[3px] h-full" style={{ background: accent }} />
    <div className="flex items-center gap-1.5 mb-3 text-[11px] text-slate-500">
      {icon}
      {label}
    </div>
    <p className="font-mono text-2xl font-medium text-slate-800 leading-none">{value}</p>
    <p className="text-[11px] text-slate-400 mt-1.5">{sub}</p>
  </div>
);

// ── StockRow ────────────────────────────────────────────────────────────────
const StockRow = ({
  item,
  dotColor,
  badgeBg,
  badgeText,
  label,
}: {
  item: StockItem;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
  label: string;
}) => (
  <div className="flex items-center gap-2.5 py-2 border-b border-slate-200 last:border-b-0">
    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: dotColor }} />
    <div className="flex-1 min-w-0">
      <p className="text-[13px] font-medium text-slate-700 truncate">{item.name}</p>
      <p className="text-[11px] text-slate-400">{item.category_name}</p>
    </div>
    <span
      className="text-[11px] font-mono px-1.5 py-0.5 rounded flex-shrink-0"
      style={{ background: badgeBg, color: badgeText }}
    >
      {label}
    </span>
  </div>
);

// ── Skeleton ────────────────────────────────────────────────────────────────
const Skeleton = () => (
  <div className="p-6 lg:p-8 animate-pulse space-y-3">
    <div className="h-3 bg-slate-200 rounded w-24 mb-5" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl h-24 shadow-sm" />
      ))}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl h-44 shadow-sm" />
      ))}
    </div>
  </div>
);

// ── Dashboard ───────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData>({
    totalProduct: 0,
    totalStock: 0,
    OrdersToday: 0,
    revenue: 0,
    outOfStock: [],
    lowStock: [],
    highestStockProduct: null,
    highestStockCategory: null,
    highestStock: null,
  });

  useAuth();

  const fetchDashboardData = async () => {
    setLoading(true);
    const start = Date.now();
    try {
      const res = await axiosApiV2.get("webinven/data/dashboard");
      setDashboard(res.data?.rows || {});
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      const remaining = 1000 - (Date.now() - start);
      setTimeout(() => setLoading(false), Math.max(0, remaining));
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <Skeleton />;

  const stats: StatCardProps[] = [
    {
      label: "Total products",
      value: dashboard.totalProduct,
      sub: "active SKUs",
      accent: "#378ADD",
      icon: <IconGrid />,
    },
    {
      label: "In stock",
      value: dashboard.totalStock.toLocaleString(),
      sub: "units available",
      accent: "#1D9E75",
      icon: <IconTrend />,
    },
    {
      label: "Orders today",
      value: dashboard.OrdersToday,
      sub: "since midnight",
      accent: "#BA7517",
      icon: <IconAlert />,
    },
    {
      label: "Revenue",
      value:
        typeof dashboard.revenue === "number"
          ? `$${dashboard.revenue.toLocaleString()}`
          : dashboard.revenue,
      sub: "today's total",
      accent: "#7F77DD",
      icon: <IconDollar />,
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-5">
        <p className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
          Live overview
        </p>
        <h1 className="text-xl font-semibold text-slate-800">Inventory Dashboard</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Stock panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Out of stock */}
        <div className="bg-red-50 border border-red-100 rounded-xl p-5">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-red-700 mb-4">
            Out of stock
          </p>
          {dashboard.outOfStock.length > 0 ? (
            dashboard.outOfStock.map((p) => (
              <StockRow
                key={p.id}
                item={p}
                dotColor="#E24B4A"
                badgeBg="#FCEBEB"
                badgeText="#A32D2D"
                label="0 left"
              />
            ))
          ) : (
            <p className="text-[13px] text-slate-300">All products in stock</p>
          )}
        </div>

        {/* Low stock */}
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-amber-700 mb-4">
            Low stock
          </p>
          {dashboard.lowStock.length > 0 ? (
            dashboard.lowStock.map((p) => (
              <StockRow
                key={p.id}
                item={p}
                dotColor="#EF9F27"
                badgeBg="#FAEEDA"
                badgeText="#854F0B"
                label={`${p.stock} left`}
              />
            ))
          ) : (
            <p className="text-[13px] text-slate-300">No low stock products</p>
          )}
        </div>

        {/* Highest stock */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-emerald-700 mb-4">
            Highest stock
          </p>
          {dashboard.highestStockProduct ? (
            <>
              <p className="font-mono text-3xl font-medium text-slate-800 leading-none">
                {dashboard.highestStock?.toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 mb-4">units in stock</p>
              <div>
                <div className="flex justify-between items-baseline py-2 border-b border-slate-50">
                  <span className="text-[11px] text-slate-400">Product</span>
                  <span className="text-[12px] font-medium text-slate-700 max-w-[55%] truncate text-right">
                    {dashboard.highestStockProduct}
                  </span>
                </div>
                <div className="flex justify-between items-baseline py-2">
                  <span className="text-[11px] text-slate-400">Category</span>
                  <span className="text-[12px] font-medium text-slate-700">
                    {dashboard.highestStockCategory}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-[13px] text-slate-300">No products available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;