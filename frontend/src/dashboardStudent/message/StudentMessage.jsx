import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { connectSocket, getSocket } from "../../socket/socket";
import { Send } from "lucide-react";

export default function StudentMessage() {
    const { user } = useSelector((state) => state.auth);

    // Load messages from local storage
    const [messages, setMessages] = useState(() => {
        if (!user) return [];
        const saved = localStorage.getItem(`student_chat_${user.username}`);
        return saved ? JSON.parse(saved) : [];
    });

    const [input, setInput] = useState("");
    const messagesEndRef = useRef(null);

    // Save messages to local storage
    useEffect(() => {
        if (user && messages.length > 0) {
            localStorage.setItem(`student_chat_${user.username}`, JSON.stringify(messages));
        }
    }, [messages, user]);

    useEffect(() => {
        if (user) {
            const socket = connectSocket(user);

            if (socket) {
                socket.off("receive_message").on("receive_message", (data) => {
                    setMessages((prev) => [...prev, data]);
                });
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

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="h-[calc(100vh-150px)] flex flex-col bg-black bg-opacity-50 border border-blue-500 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="bg-blue-900 bg-opacity-30 p-4 border-b border-blue-500">
                <h2 className="text-blue-400 font-mono text-xl">Chat with Admin</h2>
            </div>

            {/* Messages Area */}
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
    );
}
