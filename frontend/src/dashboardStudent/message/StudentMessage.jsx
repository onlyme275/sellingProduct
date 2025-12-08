import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { connectSocket, getSocket } from "../../socket/socket";
import { Send, User, Video, Phone } from "lucide-react";
import CallModal from "../../components/CallModal";

export default function StudentMessage() {
    const { user } = useSelector((state) => state.auth);

    // Load messages from local storage
    const [messages, setMessages] = useState(() => {
        if (!user) return [];
        const saved = localStorage.getItem(`student_chat_${user.username}`);
        return saved ? JSON.parse(saved) : [];
    });

    const [input, setInput] = useState("");
    const [selectedUser, setSelectedUser] = useState("Admin"); // Default to Admin
    const messagesEndRef = useRef(null);

    // Call State
    const [isCalling, setIsCalling] = useState(false);
    const [isIncomingCall, setIsIncomingCall] = useState(false);
    const [callData, setCallData] = useState(null);

    // Save messages to local storage
    useEffect(() => {
        if (user && messages.length > 0) {
            localStorage.setItem(`student_chat_${user.username}`, JSON.stringify(messages));
        }
    }, [messages, user]);

    useEffect(() => {
        if (user) {
            console.log("DEBUG: StudentMessage mounted, user:", user);
            const socket = connectSocket(user);

            if (socket) {
                console.log("DEBUG: Socket obtained in StudentMessage:", socket.id);
                socket.off("receive_message").on("receive_message", (data) => {
                    console.log("DEBUG: Student received message:", data);
                    setMessages((prev) => [...prev, data]);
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
                console.error("DEBUG: Failed to obtain socket in StudentMessage");
            }
        }
    }, [user]);

    const sendMessage = () => {
        if (!input.trim()) return;

        const socket = getSocket();
        if (socket) {
            const messageData = {
                from: user.username,
                to: "admin", // Generic target, backend handles routing to admins
                message: input,
                timestamp: new Date().toLocaleTimeString(),
            };

            socket.emit("send_message", messageData);
            setMessages((prev) => [...prev, { ...messageData, self: true }]);
            setInput("");
        }
    };

    const startCall = () => {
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
    }, [messages]);

    return (
        <div className="h-[calc(100vh-100px)] flex bg-black bg-opacity-50 border border-blue-500 rounded-xl overflow-hidden m-4 relative">
            {/* Call Modal */}
            {isCalling && (
                <CallModal
                    user={user}
                    callData={callData}
                    isIncoming={isIncomingCall}
                    onEndCall={endCall}
                    targetUser={isIncomingCall ? callData?.from : "Admin"} // Default target Admin for student
                />
            )}

            {/* Sidebar - User List */}
            <div className="w-1/4 border-r border-blue-500 bg-gray-900 flex flex-col">
                <div className="p-4 border-b border-blue-500 bg-blue-900 bg-opacity-20">
                    <h2 className="text-blue-400 font-mono font-bold text-lg">Contacts</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {/* Admin Contact */}
                    <div
                        onClick={() => setSelectedUser("Admin")}
                        className={`p-4 cursor-pointer border-b border-gray-800 hover:bg-blue-900 hover:bg-opacity-30 transition flex items-center gap-3
                            ${selectedUser === "Admin" ? "bg-blue-900 bg-opacity-50" : ""}`}
                    >
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white">
                            <User size={20} />
                        </div>
                        <div>
                            <div className="font-mono text-blue-300 font-bold">Admin</div>
                            <div className="text-xs text-gray-500">Support & Queries</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-black">
                {/* Chat Header */}
                <div className="p-4 border-b border-blue-500 bg-blue-900 bg-opacity-20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white">
                            <User size={16} />
                        </div>
                        <h3 className="text-blue-400 font-mono text-lg font-bold">
                            Chat with {selectedUser}
                        </h3>
                    </div>
                    {/* Call Buttons */}
                    <div className="flex gap-4">
                        <button onClick={startCall} className="text-blue-400 hover:text-white transition" title="Start Call">
                            <Video size={24} />
                        </button>
                    </div>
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
                                    ? "bg-blue-600 text-white rounded-br-none"
                                    : "bg-gray-800 text-blue-300 border border-blue-500 rounded-bl-none"
                                    }`}
                            >
                                {!msg.self && <p className="text-xs text-blue-500 mb-1">{msg.from}</p>}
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
                <div className="p-4 bg-gray-900 border-t border-blue-500 flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                        placeholder="Type your message..."
                        className="flex-1 bg-black border border-blue-500 text-blue-400 font-mono px-4 py-2 rounded focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                    <button
                        onClick={sendMessage}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded transition"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}
