import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../components/ui/input";
import { Mail, Lock, ArrowRight, Package } from "lucide-react";
import axiosApiV2 from "../axios";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosApiV2.post("webinven/data/auth/login", { email, password });
      if (res.data.success) {
        login(res.data.user, res.data.token);
        toast.success("Login successful! Redirecting...", { position: "top-right", autoClose: 2000 });
        const role = res.data.user.role_name;
        setTimeout(() => {
          navigate(role === "customer" ? "/products" : "/");
        }, 500);
      } else {
        toast.error(res.data.error || "Login failed", { position: "top-right", autoClose: 3000 });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid credentials or server error", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] bg-slate-900 flex-col justify-between p-12 relative overflow-hidden">
        {/* Subtle grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Top logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-slate-900" />
          </div>
          <div>
            <p className="text-white text-sm font-semibold leading-none">Inventory MS</p>
            <p className="text-slate-500 text-[10px] mt-0.5">Management System</p>
          </div>
        </div>

        {/* Center copy */}
        <div className="relative space-y-5">
          <div className="space-y-1">
            <p className="text-[11px] tracking-widest uppercase text-slate-500 font-medium">
              Version 1.0.0
            </p>
            <h1 className="text-4xl font-semibold text-white leading-snug">
              Manage your<br />inventory with<br />confidence.
            </h1>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            Track products, orders, suppliers, and stock levels — all in one clean, fast dashboard.
          </p>

          {/* Stats row */}
          <div className="flex gap-6 pt-2">
            {[
              { value: "100+", label: "Products" },
              { value: "Real-time", label: "Stock alerts" },
              { value: "Multi-role", label: "Access control" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-white text-base font-semibold">{s.value}</p>
                <p className="text-slate-500 text-[11px] mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <p className="relative text-slate-600 text-[11px]">
          © {new Date().getFullYear()} Inventory Management System
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <p className="text-sm font-semibold text-slate-800">Inventory MS</p>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-slate-800">Welcome back</h2>
            <p className="text-sm text-slate-400">Sign in to your account to continue</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="email"
                  className="pl-10 h-10 text-sm border-slate-200 focus:border-slate-400 focus:ring-0 bg-white"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="password"
                  className="pl-10 h-10 text-sm border-slate-200 focus:border-slate-400 focus:ring-0 bg-white"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 mt-2 flex items-center justify-center gap-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-700 transition-colors disabled:opacity-50 group"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin w-4 h-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-100" />
            <p className="text-[11px] text-slate-400">Inventory Management System</p>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          {/* Role hint */}
          <div className="grid grid-cols-3 gap-2">
            {["Admin", "Staff", "Customer"].map((role) => (
              <div
                key={role}
                className="flex flex-col items-center py-2.5 px-2 rounded-lg border border-slate-100 bg-white"
              >
                <div className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center mb-1">
                  <span className="text-[10px] font-semibold text-slate-600">
                    {role.charAt(0)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;