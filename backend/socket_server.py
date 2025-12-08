import socketio

sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins="*")
app = socketio.ASGIApp(sio)

# Structure: { username: { "sid": sid, "role": role } }
connected_users = {}

@sio.event
async def connect(sid, environ, auth):
    username = auth.get("username")
    role = auth.get("role")
    
    if username and role:
        # Store original username but maybe map lower->original for lookup? 
        # Simpler: Just store as is.
        connected_users[username] = {"sid": sid, "role": role}
        print(f"DEBUG: {username} ({role}) connected, SID={sid}")
        print(f"DEBUG: Current connected users: {list(connected_users.keys())}")
        # Notify admin about new user
        await notify_admin_user_list()
    else:
        print(f"DEBUG: Connection rejected for SID={sid}: Missing username or role. Auth: {auth}")
        return False  # Reject connection

@sio.event
async def disconnect(sid):
    user_to_remove = None
    for username, data in connected_users.items():
        if data["sid"] == sid:
            user_to_remove = username
            break
    
    if user_to_remove:
        del connected_users[user_to_remove]
        print(f"DEBUG: {user_to_remove} disconnected")
        await notify_admin_user_list()

async def notify_admin_user_list():
    """Helper to send the list of online users to all admins."""
    # Filter out admins from the list sent to admins (optional, but good for clarity)
    # or send everyone. Let's send everyone for now.
    users_list = [
        {"username": u, "role": d["role"]} 
        for u, d in connected_users.items()
    ]
    print(f"DEBUG: Sending user list to admins: {users_list}")
    
    for username, data in connected_users.items():
        if data["role"] == "admin":
            print(f"DEBUG: Emitting update_user_list to {username}")
            await sio.emit("update_user_list", users_list, to=data["sid"])

@sio.event
async def send_message(sid, data):
    """
    data = { "to": target_username, "message": text, "from": sender_username }
    """
    sender_username = data.get("from")
    target_username = data.get("to")
    message_text = data.get("message")
    
    print(f"DEBUG: send_message called. From: {sender_username}, To: {target_username}, Data: {data}")

    sender_data = connected_users.get(sender_username)
    
    if not sender_data:
        print(f"DEBUG: Sender {sender_username} not found in connected_users")
        return

    sender_role = sender_data["role"]
    print(f"DEBUG: Sender role: {sender_role}")

    # RULE: Student/Communication can ONLY send to admin
    if sender_role in ["student", "communication"]:
        # Find all admins and send to them
        # Ideally "to" should be "admin" or specific admin. 
        # For simplicity, if a student sends, we route to ALL admins or a specific one if provided.
        # Let's assume they send to "admin" as a generic target, or a specific admin username.
        
        # If they try to send to another student/comm, BLOCK IT.
        target_data = connected_users.get(target_username)
        if target_data and target_data["role"] != "admin":
            print(f"Blocked message from {sender_username} to {target_username} (Rule Violation)")
            return

        # If target is valid (an admin), send it.
        if target_data:
             print(f"DEBUG: Routing to specific admin {target_username} (SID: {target_data['sid']})")
             await sio.emit("receive_message", data, to=target_data["sid"])
        
        # Also allow sending to a generic "admin" room if we implemented rooms, 
        # but for now let's rely on specific username targeting or finding an admin.
        # If target is "admin" (generic), broadcast to all admins.
        if target_username == "admin":
            print(f"DEBUG: Broadcasting to all admins")
            for u, d in connected_users.items():
                if d["role"] == "admin":
                    await sio.emit("receive_message", data, to=d["sid"])

    # RULE: Admin can send to ANYONE
    elif sender_role == "admin":
        target_data = connected_users.get(target_username)
        if target_data:
            print(f"DEBUG: Admin sending to {target_username} (SID: {target_data['sid']})")
            await sio.emit("receive_message", data, to=target_data["sid"])
        else:
            print(f"DEBUG: Target user {target_username} not found in connected_users. Available: {list(connected_users.keys())}")

@sio.event
async def call_user(sid, data):
    """
    data = { "userToCall": username, "signalData": offer, "from": username }
    """
    target_username = data.get("userToCall")
    target_data = connected_users.get(target_username)

    # Fallback: Case-insensitive search if exact match fails
    if not target_data:
        print(f"DEBUG: Exact match failed for {target_username}. Searching case-insensitive...")
        for user, user_data in connected_users.items():
            if user.lower() == target_username.lower():
                target_data = user_data
                target_username = user # Update to the found key
                print(f"DEBUG: Found {user} matching {target_username}")
                break
    
    if target_data:
        print(f"DEBUG: Call initiated from {data.get('from')} to {target_username}")
        await sio.emit("call_user", {
            "signal": data.get("signalData"),
            "from": data.get("from")
        }, to=target_data["sid"])
    else:
        print(f"DEBUG: Call failed. User {target_username} not found in {list(connected_users.keys())}")

@sio.event
async def answer_call(sid, data):
    """
    data = { "to": caller_username, "signal": answer }
    """
    target_username = data.get("to")
    target_data = connected_users.get(target_username)
    
    if target_data:
        print(f"DEBUG: Call answered by {target_username} for {data.get('to')}")
        await sio.emit("call_accepted", data.get("signal"), to=target_data["sid"])

@sio.event
async def ice_candidate(sid, data):
    """
    data = { "to": target_username, "candidate": candidate }
    """
    target_username = data.get("to")
    target_data = connected_users.get(target_username)
    
    if target_data:
        await sio.emit("ice_candidate", data.get("candidate"), to=target_data["sid"])

@sio.event
async def end_call(sid, data):
    """
    data = { "to": target_username }
    """
    target_username = data.get("to")
    target_data = connected_users.get(target_username)
    
    if target_data:
        await sio.emit("end_call", {}, to=target_data["sid"])

@sio.event
async def broadcast_message(sid, data):
    """
    Admin only: Send to ALL users.
    data = { "message": text, "from": sender_username }
    """
    sender_username = data.get("from")
    sender_data = connected_users.get(sender_username)
    
    if sender_data and sender_data["role"] == "admin":
        # Broadcast to everyone except sender
        for username, user_data in connected_users.items():
            if username != sender_username:
                await sio.emit("receive_message", {
                    "from": sender_username,
                    "to": username,
                    "message": data.get("message"),
                    "isBroadcast": True
                }, to=user_data["sid"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
