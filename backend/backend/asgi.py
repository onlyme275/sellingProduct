import os
from django.core.asgi import get_asgi_application
import socketio
from socket_server import sio  # your Socket.IO server

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")

django_asgi_app = get_asgi_application()

# Wrap Django ASGI app with Socket.IO
application = socketio.ASGIApp(sio, django_asgi_app)
