import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/Slice/authSlice";
import { useNavigate, Navigate, Outlet, useParams } from "react-router-dom";
import { BookOpen, LogOut } from "lucide-react";
import StudentSidebar from "./sidebar/Sidebar";

export default function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { username } = useParams();

  // Redirect /student-dashboard → /student-dashboard/:username
  useEffect(() => {
    if (!username && user) {
      navigate(`/student-dashboard/${user.username}`, { replace: true });
    }
  }, [username, user, navigate]);

  // If not logged in → redirect
  if (!user) return <Navigate to="/" replace />;

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex">
      {/* Sidebar */}
      <StudentSidebar />

      {/* Main Content */}
      <div className="flex-1 ml-64">
        {/* Header */}
        <div className="bg-black bg-opacity-50 border-b border-blue-500">
          <div className="px-8 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <BookOpen className="text-blue-400" size={32} />
              <h1 className="text-2xl font-bold text-blue-400 font-mono">
                STUDENT DASHBOARD - {username || user.username}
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

        {/* Dynamic Page */}
        <div className="px-8 py-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
