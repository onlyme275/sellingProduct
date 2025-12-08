import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { connectSocket, getSocket } from "../../socket/socket";
import { fetchAllUsers } from "../../store/Slice/authSlice";
import { Send, Users, Radio, Search, Video, Phone } from "lucide-react";
import CallModal from "../../components/CallModal";

export default function AdminMessages() {
  const dispatch = useDispatch();
  const { user, allUsers: allRegisteredUsers } = useSelector((state) => state.auth);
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

  // Call State
  const [isCalling, setIsCalling] = useState(false);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [callData, setCallData] = useState(null);

  // Fetch all registered users on mount
  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  // Save chats to local storage whenever they change
  useEffect(() => {
    localStorage.setItem("admin_chats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (user) {
      console.log("DEBUG: AdminMessages mounted, user:", user);
      const socket = connectSocket(user);

      if (socket) {
        console.log("DEBUG: Socket obtained in AdminMessages:", socket.id);

        // Listen for user list updates
        socket.off("update_user_list").on("update_user_list", (users) => {
          console.log("DEBUG: Received update_user_list:", users);
          const filtered = users.filter(u => u.username !== user.username);
          console.log("DEBUG: Filtered users:", filtered);
          setOnlineUsers(filtered);
        });

        // Listen for incoming messages
        socket.off("receive_message").on("receive_message", (data) => {
          console.log("DEBUG: Received message:", data);
          const sender = data.from;

          setChats((prev) => {
            const userChat = prev[sender] || [];
            return {
              ...prev,
              [sender]: [...userChat, data]
            };
          });
        });

        // Listen for incoming calls
        socket.off("call_user").on("call_user", (data) => {
          console.log("DEBUG: Incoming call from:", data.from);
          setCallData(data);
          setIsIncomingCall(true);
          setIsCalling(true);
        });

        socket.off("end_call").on("end_call", () => {
          setIsCalling(false);
          setIsIncomingCall(false);
          setCallData(null);
        });

      } else {
        console.error("DEBUG: Failed to obtain socket connection");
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

  const startCall = () => {
    if (!selectedUser || selectedUser === "BROADCAST") return;
    setIsCalling(true);
    setIsIncomingCall(false);
  }

  const endCall = () => {
    setIsCalling(false);
    setIsIncomingCall(false);
    setCallData(null);
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, selectedUser]);

  const currentChat = selectedUser && selectedUser !== "BROADCAST" ? (chats[selectedUser] || []) : [];

  // Combine All Registered Users + Online Status + Chat History
  const allUsers = React.useMemo(() => {
    const uniqueUsers = new Map();

    // 1. Add ALL registered users from DB (Base list)
    if (allRegisteredUsers) {
      allRegisteredUsers.forEach(u => {
        if (u.username !== user?.username) { // Exclude self
          uniqueUsers.set(u.username, { ...u, isOnline: false });
        }
      });
    }

    // 2. Update with Online status
    onlineUsers.forEach(u => {
      if (uniqueUsers.has(u.username)) {
        uniqueUsers.set(u.username, { ...uniqueUsers.get(u.username), isOnline: true });
      } else {
        // Fallback if socket user isn't in DB list yet (rare race condition)
        uniqueUsers.set(u.username, { ...u, isOnline: true });
      }
    });

    // 3. Ensure users with chat history are included (if deleted from DB but still in local storage)
    Object.keys(chats).forEach(username => {
      if (!uniqueUsers.has(username)) {
        uniqueUsers.set(username, { username, role: "Offline", isOnline: false });
      }
    });

    return Array.from(uniqueUsers.values());
  }, [allRegisteredUsers, onlineUsers, chats, user]);

  // Filter users based on search
  const filteredUsers = allUsers.filter(u =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-150px)] flex bg-black bg-opacity-50 border border-purple-500 rounded-xl overflow-hidden relative">

      {/* Call Modal */}
      {isCalling && (
        <CallModal
          user={user}
          callData={callData}
          isIncoming={isIncomingCall}
          onEndCall={endCall}
          targetUser={isIncomingCall ? callData?.from : selectedUser}
        />
      )}

      {/* Sidebar: User List */}
      <div className="w-1/4 border-r border-purple-500 bg-gray-900 flex flex-col">
        <div className="p-4 border-b border-purple-500 bg-purple-900 bg-opacity-20">
          <h2 className="text-purple-400 font-mono font-bold flex items-center gap-2 mb-3">
            <Users size={18} /> Users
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
          {/* User List */}
          {filteredUsers.length > 0 ? (
            filteredUsers.map((u) => (
              <div
                key={u.username}
                onClick={() => setSelectedUser(u.username)}
                className={`p-4 cursor-pointer border-b border-gray-800 hover:bg-purple-900 hover:bg-opacity-30 transition flex justify-between items-center
                  ${selectedUser === u.username ? "bg-purple-900 bg-opacity-50" : ""}`}
              >
                <div>
                  <div className="font-mono text-purple-300 font-bold">{u.username}</div>
                  <div className="text-xs text-gray-500 uppercase">{u.role}</div>
                </div>
                {/* Online Indicator */}
                <div className={`w-3 h-3 rounded-full ${u.isOnline ? "bg-green-500 shadow-[0_0_5px_#22c55e]" : "bg-gray-600"}`} title={u.isOnline ? "Online" : "Offline"}></div>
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
                Chat with {selectedUser}
              </h3>

              {selectedUser !== "BROADCAST" && (
                <div className="flex gap-4">
                  <button onClick={startCall} className="text-purple-400 hover:text-white transition" title="Start Call">
                    <Video size={24} />
                  </button>
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {currentChat.map((msg, index) => (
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
              ))}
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
