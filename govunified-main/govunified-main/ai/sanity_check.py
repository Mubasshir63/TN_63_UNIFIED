from fastapi.testclient import TestClient
from app import app
import traceback

client = TestClient(app)

print("Testing GET /")
try:
    response = client.get("/")
    print(f"GET / Status: {response.status_code}")
    print(f"GET / Body: {response.json()}")
except Exception:
    print(traceback.format_exc())

print("\nTesting POST /voice-chat with Request (no body)")
try:
    # We send arbitrary data since we changed signature to request: Request (or stubborn UploadFile?)
    # Let's check what app.py has currently.
    # It has `async def voice_chat(request: Request):`
    response = client.post("/voice-chat", content=b"dummy")
    print(f"POST /voice-chat Status: {response.status_code}")
    print(f"POST /voice-chat Body: {response.text}")
except Exception:
    print("CRASH IN POST /voice-chat")
    print(traceback.format_exc())
