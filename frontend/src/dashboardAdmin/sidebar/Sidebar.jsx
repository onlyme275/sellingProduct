import React from "react";
import { NavLink } from "react-router-dom";
import { MessageCircle, PackageSearch, Shield, Terminal } from "lucide-react";

export default function Sidebar() {
  const links = [
    { name: "Messages", path: "/admin-dashboard/messages", icon: <MessageCircle size={20} /> },
    { name: "Products", path: "/admin-dashboard/products", icon: <PackageSearch size={20} /> },
    { name: "Tribe",   path: "/admin-dashboard/tribe", icon: <Terminal size={20} />}
  ];

  return (
    <div className="h-screen w-64 bg-black bg-opacity-60 border-r border-purple-500 p-5 fixed">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <Shield className="text-purple-400" size={28} />
        <h1 className="font-mono text-purple-400 text-xl font-bold">
          CONTROL PANEL
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-4">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg font-mono transition
              ${
                isActive
                  ? "bg-purple-600 text-white"
                  : "text-purple-300 hover:bg-purple-700 hover:text-white"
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
