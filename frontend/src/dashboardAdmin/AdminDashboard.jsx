import React from "react";
import Sidebar from "./sidebar/Sidebar";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/Slice/authSlice";
import { Shield, LogOut } from "lucide-react";
import { useNavigate, Outlet } from "react-router-dom";

export default function AdminDashboard() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 ml-64">

        {/* Header */}
        <div className="bg-black bg-opacity-50 border-b border-purple-500">
          <div className="px-8 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Shield className="text-purple-400" size={32} />
              <h1 className="text-2xl font-bold text-purple-400 font-mono">
                ADMIN DASHBOARD
              </h1>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>

        {/* Dynamic Page Content */}
        <div className="px-8 py-8">
          <Outlet />
        </div>

      </div>
    </div>
  );
}
