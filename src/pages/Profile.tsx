"use client";
import { useEffect, useState } from "react";
import axiosApiV2 from "../axios";
import { toast } from "react-toastify";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

interface UserProfile { id: number; username: string; email: string; address?: string; role_name: string; }

export default function Profile() {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [form, setForm] = useState({ username: "", email: "", address: "", password: "" });
    const [loading, setLoading] = useState(false);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await axiosApiV2.get("/webinven/data/user/profile");
            setUser(res.data.rows);
            setForm({ username: res.data.rows.username, email: res.data.rows.email, address: res.data.rows.address || "", password: "" });
        } catch { toast.error("Failed to load profile"); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchProfile(); }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleUpdate = async () => {
        if (!user) return toast.error("User not loaded");
        setLoading(true);
        try {
            const payload: any = { username: form.username, address: form.address };
            if (form.password) payload.password = form.password;
            const res = await axiosApiV2.put(`/webinven/data/user/profile/${user.id}`, payload);
            setUser(res.data.rows);
            localStorage.setItem("user", JSON.stringify(res.data.rows));
            toast.success("Profile updated successfully");
        } catch { toast.error("Failed to update profile"); }
        finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen p-8">
            <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg">
                <h1 className="text-2xl font-bold mb-6">My Profile</h1>
                <div className="mb-4">
                <Label className="mb-2">Username</Label>
                <Input name="username" value={form.username} onChange={handleChange} className="py-5"/>
                </div>
                <div className="mb-4">
                <Label className="mb-2">Email</Label>
                <Input name="email" value={form.email} onChange={handleChange} disabled className="py-5" />
                </div>
                <div className="mb-4">
                <Label className="mb-2">Address</Label>
                <Input name="address" value={form.address} onChange={handleChange} className="py-5" />
                </div>
                <div className="mb-4">
                <Label className="mb-2">Password</Label>
                <Input type="password" name="password" value={form.password} onChange={handleChange} className="py-5" />
                </div>
                <button className="w-full p-3 text-center justify-center rounded-lg flex text-sm font-semibold items-center gap-2 mt-6 bg-green-400 text-gray-50 hover:bg-green-500 transition-all cursor-pointer" onClick={handleUpdate} disabled={loading}>{loading ? "Updating..." : "Update Profile"}</button>
            </div>
        </div>
    );
}
