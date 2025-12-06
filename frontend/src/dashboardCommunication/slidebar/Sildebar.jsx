import React from "react";
import { NavLink } from "react-router-dom";
import { MessageCircle, Bell, User } from "lucide-react";
import { useSelector } from "react-redux";

export default function CommunicationSidebar() {
  const { user } = useSelector((state) => state.auth);
  const links = [
    { name: "Messages", path: `/communication-dashboard/${user?.username}/communication-messages`, icon: <MessageCircle size={20} /> },
  ];

  return (
    <div className="h-screen w-64 bg-black bg-opacity-60 border-r border-green-500 p-5 fixed">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <MessageCircle className="text-green-400" size={28} />
        <h1 className="font-mono text-green-400 text-xl font-bold">
          COMM PANEL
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
              ${isActive
                ? "bg-green-600 text-white"
                : "text-green-300 hover:bg-green-700 hover:text-white"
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
