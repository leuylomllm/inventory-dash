  import { useEffect, useState } from "react";
  import axiosApiV2 from "../axios";
  import { DataTable } from "../components/ui/DataTable";
  import {
    Card,
    CardContent,
  } from "../components/ui/card";
  import { Input } from "../components/ui/input";
  import Swal from "sweetalert2";
  import { Loader2, List, EyeOff, Eye } from "lucide-react";
  import { toast } from "react-toastify";
  import { getUserColumns, type User } from "../components/app/user-columns";
  import { Label } from "../components/ui/label";
  import Loading from "../assets/Loading4.webm";
  import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "../components/ui/select";
  import { Textarea } from "../components/ui/textarea";

  type Form = { username: string; password: string; email: string; address: string; role_id: number };
  type Errors = Partial<Record<keyof Form, string>>;

  export default function UserPage() {
    const [form, setForm] = useState<Form>({
      username: "",
      password: "",
      email: "",
      address: "",
      role_id: 0,
    });
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [editUser, setEditUser] = useState<User | null>(null);
    // const [viewUser, setViewUser] = useState<User | null>(null);
    // const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    // const userRole = storedUser?.role_name || "";
    const [roles, setRoles] = useState<{ id: number; role_name: string }[]>([]);
    const [showPassword, setShowPassword] = useState(false);

    // ✅ Fetch categories
    const fetchUsers = async () => {
      setLoading(true);
      const MIN_LOADING_TIME = 1000; // 1 second
      const start = Date.now();
      try {
        const res = await axiosApiV2.get("webinven/data/user/list");
        setUsers(res.data.rows || []);
      } catch (error) {
        console.error("Error loading users:", error);
      }
      finally {
        const elapsed = Date.now() - start;
        const remaining = MIN_LOADING_TIME - elapsed;
        if (remaining > 0) {
          setTimeout(() => setLoading(false), remaining);
        } else {
          setLoading(false);
        }
      }
    };

    const getData = async () => {
      try {
        const res = await axiosApiV2.post("webinven/data/user/formload");
        setRoles(res.data.rows || []);
        console.log(res.data.rows, "roles");
      } catch (error) {
        console.error("Error loading roles:", error);
      }
    };
    useEffect(() => {
      fetchUsers();
      getData();
    }, []);

    const [errors, setErrors] = useState<Errors>({});

    const validateForm = () => {
    const newErrors: Errors = {};

    if (!form.username?.trim()) {
      newErrors.username = "Username is required.";
    } else if (form.username.length > 50) {
      newErrors.username = "Username must be less than 50 characters.";
    }

    if (!form.email?.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Invalid email format.";
    }

    if (!form.role_id) {
      newErrors.role_id = "Role is required.";
    }

    if (!form.password?.trim()) {
      newErrors.password = "Password is required.";
    } else if (form.password.length > 200) {
      newErrors.password = "Password must be less than 200 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


    // ✅ Submit (Create or Update)
    const handleSubmit = async () => {
      if (!validateForm()) return;
      setLoading(true);
      try {
        if (editUser) {
          await axiosApiV2.put(`webinven/data/user/${editUser.id}`, form);
          toast.success("User updated");
        } else {
          await axiosApiV2.post("webinven/data/user", form);
          toast.success("User created successfully");
        }
        setForm({
          username: "",
          password: "",
          email: "",
          address: "",
          role_id: 0,
        });
        setEditUser(null);
        fetchUsers();
      } catch (error) {
        console.error("Error saving user:", error);
        toast.error("Failed to save user");
      } finally {
        setLoading(false);
      }
    };

    const handleEdit = (user: User) => {
      setForm({
        username: user.username,
        password: user.password,
        email: user.email,
        address: user.address,
        role_id: user.role_id,
      });
      setEditUser(user);
    };

    const handleDelete = async (user: User) => {
      const result = await Swal.fire({
        title: `Delete user "${user.username}"?`,
        text: "This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
      });

      if (!result.isConfirmed) return;

      try {
        await axiosApiV2.delete(`webinven/data/user/delete/${user.id}`);
        toast.success("User deleted");
        fetchUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
        toast.error("Failed to delete user");
      }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !loading) handleSubmit();
    };

    // ✅ Dynamic columns with actions
    const columns = getUserColumns({
      onEdit: handleEdit,
      onDelete: handleDelete
    });

    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-[400px]">
              <video muted autoPlay loop className="w-24 h-24 sm:w-32 sm:h-32 mb-4">
                <source src={Loading} type="video/webm" />
              </video>
              <p className="text-gray-600 font-lato font-semibold text-base sm:text-lg">
                Loading users...
              </p>
            </div>
      );
    }
    return (
      <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
        <div className="">
          <div className="flex flex-col lg:flex-row gap-6">
            
          <div className="w-full lg:w-1/3 flex flex-col">
            <Card className="flex-1 shadow-xl border-0 bg-white/80 backdrop-blur-sm hover:shadow-2xl transition-shadow duration-300 h-full">
            
              <CardContent className="flex-1 overflow-auto">
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Username <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="text"
                      placeholder="e.g., Electronics, Furniture"
                      value={form.username}
                      onChange={(e) => {
                        setForm({ ...form, username: e.target.value });

                        // Clear the error as soon as the user types
                        if (errors.username) {
                          setErrors((prev: Errors) => ({
                            ...prev,
                            username: undefined,
                          }));
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      className={` ${
                        errors.username ? "border-red-500" : "py-5"
                      }`}
                    />
                    {errors.username && (
                      <p className="text-xs text-destructive mt-1">
                        {errors.username}
                      </p>
                    )}
                  </div>
                  <div className="relative">
                    <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Password <span className="text-red-500">*</span>
                    </Label>

                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="password"
                        value={form.password}
                        onChange={(e) => {
                          setForm({ ...form, password: e.target.value });
                          if (errors.password) {
                            setErrors((prev: Errors) => ({
                              ...prev,
                              password: undefined,
                            }));
                          }
                        }}
                        onKeyPress={handleKeyPress}
                        className={`pr-10 ${
                          errors.password ? "border-red-500" : "py-5"
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {errors.password && (
                      <p className="text-xs text-destructive mt-1">
                        {errors.password}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });

                        // Clear the error as soon as the user types
                        if (errors.email) {
                          setErrors((prev: Errors) => ({
                            ...prev,
                            email: undefined,
                          }));
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      className={` ${errors.email ? "border-red-500" : "py-5"}`}
                    />
                    {errors.email && (
                      <p className="text-xs text-destructive mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Address <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      placeholder="address"
                      value={form.address}
                      onChange={(e) => {
                        setForm({ ...form, address: e.target.value });

                      
                      }}
                      onKeyPress={handleKeyPress}
                  
                    />
                    
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                      Role <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={form.role_id?.toString() || undefined}
                      onValueChange={(value) => {
                        setForm({ ...form, role_id: Number(value) });
                        if (errors.role_id)
                          setErrors((prev) => ({ ...prev, role_id: "" }));
                      }}
                    >
                      <SelectTrigger
                        className={`w-full cursor-pointer ${
                          errors.role_id ? "border-red-500" : "py-5"
                        }`}
                      >
                        <SelectValue placeholder="Select Role" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectGroup>
                          {roles.map((role) => (
                            <SelectItem key={role.id} value={String(role.id)}>
                              {role.role_name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>

                    {errors.role_id && (
                      <p className="text-xs text-destructive">{errors.role_id}</p>
                    )}
                  </div>

                  {/* View  */}

                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full p-3 text-center justify-center rounded-lg flex text-sm font-semibold items-center gap-2 bg-green-400 text-gray-50 hover:bg-green-500 transition-all cursor-pointer"
                  >
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin " />
                    )}
                    {editUser
                      ? loading
                        ? "Updating..."
                        : "Update User"
                      : loading
                      ? "Saving..."
                      : "Add"}
                  </button>
                  {editUser && (
                    <button
                      onClick={() => {
                        setEditUser(null);
                        setForm({
                          username: "",
                          password: "",
                          email: "",
                          address: "",
                          role_id: 0,
                        });
                      }}
                      className="w-full p-3 text-center justify-center rounded-lg flex text-sm font-semibold items-center gap-2 bg-red-400 text-gray-50 hover:bg-red-500 transition-all cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </CardContent>
              </Card>
          </div>
            {/* Left Side: Form */}

            {/* Right Side: DataTable */}
            <div className="w-full lg:w-2/3 flex flex-col">
              <div className="flex-1 h-full">
                <DataTable
                  columns={columns}
                  data={users}
                  icon={List}
                  searchKey="username"
                  searchPlaceholder="Search users..."
                  badge={{
                    count: users.length,
                    label: users.length === 1 ? "user" : "users",
                  }}
                  className="h-full"
                  showAddButton={false}
                />
              </div>
            </div>
            </div>
        </div>
      </div>
    );
  }
