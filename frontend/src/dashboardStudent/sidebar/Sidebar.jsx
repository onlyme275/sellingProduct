import React from "react";
import { NavLink } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useSelector } from "react-redux";

export default function StudentSidebar() {
  const { user } = useSelector((state) => state.auth);
  const links = [
    { name: "Message", path: `/student-dashboard/${user?.username}/message`, icon: <BookOpen size={20} /> },
  ];

  return (
    <div className="h-screen w-64 bg-black bg-opacity-60 border-r border-blue-500 p-5 fixed">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <BookOpen className="text-blue-400" size={28} />
        <h1 className="font-mono text-blue-400 text-xl font-bold">STUDENT PANEL</h1>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-4">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg font-mono transition
              ${isActive
                ? "bg-blue-600 text-white"
                : "text-blue-300 hover:bg-blue-700 hover:text-white"
              }`
            }
          >
            {link.icon}
            {link.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}


