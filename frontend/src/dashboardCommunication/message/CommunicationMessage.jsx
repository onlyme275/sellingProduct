import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { connectSocket, getSocket } from "../../socket/socket";
import { Send, User } from "lucide-react";

export default function CommunicationMessage() {
  const { user } = useSelector((state) => state.auth);

  // Load messages from local storage
  const [messages, setMessages] = useState(() => {
    if (!user) return [];
    const saved = localStorage.getItem(`comm_chat_${user.username}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [input, setInput] = useState("");
  const [selectedUser, setSelectedUser] = useState("Admin"); // Default to Admin
  const messagesEndRef = useRef(null);

  // Save messages to local storage
  useEffect(() => {
    if (user && messages.length > 0) {
      localStorage.setItem(`comm_chat_${user.username}`, JSON.stringify(messages));
    }
  }, [messages, user]);

  useEffect(() => {
    if (user) {
      console.log("DEBUG: CommunicationMessage mounted, user:", user);
      const socket = connectSocket(user);

      if (socket) {
        console.log("DEBUG: Socket obtained in CommunicationMessage:", socket.id);
        socket.off("receive_message").on("receive_message", (data) => {
          console.log("DEBUG: Communication received message:", data);
          setMessages((prev) => [...prev, data]);
        });
      } else {
        console.error("DEBUG: Failed to obtain socket in CommunicationMessage");
      }
    }
  }, [user]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const socket = getSocket();
    if (socket) {
      const messageData = {
        from: user.username,
        to: "admin", // Generic target
        message: input,
        timestamp: new Date().toLocaleTimeString(),
      };

      socket.emit("send_message", messageData);
      setMessages((prev) => [...prev, { ...messageData, self: true }]);
      setInput("");
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-[calc(100vh-100px)] flex bg-black bg-opacity-50 border border-green-500 rounded-xl overflow-hidden m-4">
      {/* Sidebar - User List */}
      <div className="w-1/4 border-r border-green-500 bg-gray-900 flex flex-col">
        <div className="p-4 border-b border-green-500 bg-green-900 bg-opacity-20">
          <h2 className="text-green-400 font-mono font-bold text-lg">Contacts</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {/* Admin Contact */}
          <div
            onClick={() => setSelectedUser("Admin")}
            className={`p-4 cursor-pointer border-b border-gray-800 hover:bg-green-900 hover:bg-opacity-30 transition flex items-center gap-3
              ${selectedUser === "Admin" ? "bg-green-900 bg-opacity-50" : ""}`}
          >
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white">
              <User size={20} />
            </div>
            <div>
              <div className="font-mono text-green-300 font-bold">Admin</div>
              <div className="text-xs text-gray-500">Support & Queries</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-black">
        {/* Chat Header */}
        <div className="p-4 border-b border-green-500 bg-green-900 bg-opacity-20 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white">
            <User size={16} />
          </div>
          <h3 className="text-green-400 font-mono text-lg font-bold">
            Chat with {selectedUser}
          </h3>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.self ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-lg font-mono text-sm ${msg.self
                    ? "bg-green-600 text-white rounded-br-none"
                    : "bg-gray-800 text-green-300 border border-green-500 rounded-bl-none"
                  }`}
              >
                {!msg.self && <p className="text-xs text-green-500 mb-1">{msg.from}</p>}
                <p>{msg.message}</p>
                <p className="text-[10px] opacity-70 mt-1 text-right">
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-gray-900 border-t border-green-500 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 bg-black border border-green-500 text-green-400 font-mono px-4 py-2 rounded focus:outline-none focus:ring-1 focus:ring-green-400"
          />
          <button
            onClick={sendMessage}
            className="bg-green-600 hover:bg-green-700 text-white p-2 rounded transition"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
