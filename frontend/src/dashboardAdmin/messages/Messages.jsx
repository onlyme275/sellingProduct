import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { connectSocket, getSocket } from "../../socket/socket";
import { Send, Users, Radio, Search } from "lucide-react";

export default function AdminMessages() {
  const { user } = useSelector((state) => state.auth);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null); // username or "BROADCAST"

  // Load chats from local storage or default to empty
  const [chats, setChats] = useState(() => {
    const savedChats = localStorage.getItem("admin_chats");
    return savedChats ? JSON.parse(savedChats) : {};
  });

  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef(null);

  // Save chats to local storage whenever they change
  useEffect(() => {
    localStorage.setItem("admin_chats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (user) {
      const socket = connectSocket(user);

      if (socket) {
        // Listen for user list updates
        socket.off("update_user_list").on("update_user_list", (users) => {
          setOnlineUsers(users.filter(u => u.username !== user.username));
        });

        // Listen for incoming messages
        socket.off("receive_message").on("receive_message", (data) => {
          const sender = data.from;

          setChats((prev) => {
            const userChat = prev[sender] || [];
            return {
              ...prev,
              [sender]: [...userChat, data]
            };
          });
        });
      }
    }
  }, [user]);

  const sendMessage = () => {
    if (!input.trim() || !selectedUser) return;

    const socket = getSocket();
    if (socket) {
      const messageData = {
        from: user.username,
        message: input,
        timestamp: new Date().toLocaleTimeString(),
      };

      if (selectedUser === "BROADCAST") {
        socket.emit("broadcast_message", messageData);
      } else {
        messageData.to = selectedUser;
        socket.emit("send_message", messageData);

        // Add to local chat history
        setChats((prev) => ({
          ...prev,
          [selectedUser]: [...(prev[selectedUser] || []), { ...messageData, self: true }]
        }));
      }

      setInput("");
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, selectedUser]);

  const currentChat = selectedUser && selectedUser !== "BROADCAST" ? (chats[selectedUser] || []) : [];

  // Filter users based on search
  const filteredUsers = onlineUsers.filter(u =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-150px)] flex bg-black bg-opacity-50 border border-purple-500 rounded-xl overflow-hidden">

      {/* Sidebar: User List */}
      <div className="w-1/4 border-r border-purple-500 bg-gray-900 flex flex-col">
        <div className="p-4 border-b border-purple-500 bg-purple-900 bg-opacity-20">
          <h2 className="text-purple-400 font-mono font-bold flex items-center gap-2 mb-3">
            <Users size={18} /> Online Users
          </h2>

          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black border border-purple-500 text-purple-300 text-sm rounded px-3 py-1 pl-8 focus:outline-none focus:ring-1 focus:ring-purple-400"
            />
            <Search size={14} className="absolute left-2 top-2 text-purple-500" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Broadcast Option */}
          <div
            onClick={() => setSelectedUser("BROADCAST")}
            className={`p-4 cursor-pointer border-b border-gray-800 hover:bg-purple-900 hover:bg-opacity-30 transition
              ${selectedUser === "BROADCAST" ? "bg-purple-900 bg-opacity-50" : ""}`}
          >
            <div className="flex items-center gap-2 text-red-400 font-bold font-mono">
              <Radio size={16} /> BROADCAST ALL
            </div>
          </div>

          {/* User List */}
          {filteredUsers.length > 0 ? (
            filteredUsers.map((u) => (
              <div
                key={u.username}
                onClick={() => setSelectedUser(u.username)}
                className={`p-4 cursor-pointer border-b border-gray-800 hover:bg-purple-900 hover:bg-opacity-30 transition
                  ${selectedUser === u.username ? "bg-purple-900 bg-opacity-50" : ""}`}
              >
                <div className="font-mono text-purple-300">{u.username}</div>
                <div className="text-xs text-gray-500 uppercase">{u.role}</div>
              </div>
            ))
          ) : (
            <div className="p-4 text-gray-500 text-sm text-center font-mono">
              No users found
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-black">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-purple-500 bg-purple-900 bg-opacity-20 flex justify-between items-center">
              <h3 className="text-purple-400 font-mono text-lg">
                {selectedUser === "BROADCAST" ? "Broadcasting to Everyone" : `Chat with ${selectedUser}`}
              </h3>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {selectedUser === "BROADCAST" ? (
                <div className="text-center text-gray-500 font-mono mt-10">
                  <Radio size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Messages sent here will be broadcast to ALL connected users.</p>
                  <p className="text-sm mt-2">They cannot reply to this broadcast channel directly.</p>
                </div>
              ) : (
                currentChat.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.self ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] p-3 rounded-lg font-mono text-sm ${msg.self
                          ? "bg-purple-600 text-white rounded-br-none"
                          : "bg-gray-800 text-purple-300 border border-purple-500 rounded-bl-none"
                        }`}
                    >
                      <p>{msg.message}</p>
                      <p className="text-[10px] opacity-70 mt-1 text-right">
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-gray-900 border-t border-purple-500 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder={selectedUser === "BROADCAST" ? "Type broadcast message..." : "Type your message..."}
                className="flex-1 bg-black border border-purple-500 text-purple-400 font-mono px-4 py-2 rounded focus:outline-none focus:ring-1 focus:ring-purple-400"
              />
              <button
                onClick={sendMessage}
                className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded transition"
              >
                <Send size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-600 font-mono">
            Select a user to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
