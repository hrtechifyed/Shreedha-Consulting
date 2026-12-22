"""Loopback-only deterministic reference peer; never deploy as a public service."""
import json
import re
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from uuid import uuid4

MAX_BYTES = 4096

def acknowledgement(text):
    challenges = re.findall(r'ARIA-ACK:[a-f0-9]{32}\b', text)
    return challenges[0] if len(challenges) == 1 else "Reference peer: unsupported request"

def handle(request):
    rpc_id = request.get("id") if isinstance(request, dict) else None
    def error(code, message):
        return {"jsonrpc": "2.0", "id": rpc_id, "error": {"code": code, "message": message}}
    if not isinstance(request, dict) or request.get("jsonrpc") != "2.0" or not isinstance(rpc_id, str):
        return error(-32600, "Invalid request")
    if request.get("method") != "message/send":
        return error(-32601, "Method not found")
    try:
        message = request["params"]["message"]
        parts = message["parts"]
        if (message["kind"] != "message" or message["role"] != "user"
                or not isinstance(message["messageId"], str) or len(parts) != 1
                or parts[0]["kind"] != "text" or not isinstance(parts[0]["text"], str)):
            raise ValueError()
        text = parts[0]["text"]
    except (KeyError, IndexError, TypeError, ValueError):
        return error(-32602, "Invalid params")
    return {"jsonrpc": "2.0", "id": rpc_id, "result": {
        "kind": "message", "role": "agent", "messageId": str(uuid4()),
        "parts": [{"kind": "text", "text": acknowledgement(text)}]}}

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        if self.path != "/":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "-1"))
            if not 0 <= length <= MAX_BYTES:
                self.send_error(413)
                return
            request = json.loads(self.rfile.read(length))
        except (ValueError, UnicodeError):
            result = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
        else:
            result = handle(request)
        body = json.dumps(result).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

def main():
    if "--sdk" in sys.argv:
        # Optional official A2A v0.3 SDK path; no fallback on failure.
        import socket
        import uvicorn
        from a2a.server.agent_execution import AgentExecutor
        from a2a.server.apps import A2AStarletteApplication
        from a2a.server.request_handlers import DefaultRequestHandler
        from a2a.server.tasks import InMemoryTaskStore
        from a2a.types import AgentCard, AgentCapabilities, AgentSkill
        from a2a.utils import new_agent_text_message

        class ReferenceExecutor(AgentExecutor):
            async def execute(self, context, event_queue):
                await event_queue.enqueue_event(new_agent_text_message(acknowledgement(context.get_user_input())))
            async def cancel(self, context, event_queue):
                raise NotImplementedError("No tasks")

        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
            card = AgentCard(name="ARIA local reference", description="Synthetic greeting only",
                url=f"http://127.0.0.1:{port}/", version="0.1.0", protocolVersion="0.3.0",
                capabilities=AgentCapabilities(streaming=False, pushNotifications=False),
                defaultInputModes=["text/plain"], defaultOutputModes=["text/plain"],
                skills=[AgentSkill(id="hello", name="hello", description="Synthetic greeting", tags=["test"])])
            handler = DefaultRequestHandler(agent_executor=ReferenceExecutor(), task_store=InMemoryTaskStore())
            app = A2AStarletteApplication(agent_card=card, http_handler=handler, max_content_length=MAX_BYTES).build()
            sock.listen()
            print(port, flush=True)
            uvicorn.Server(uvicorn.Config(app, log_level="warning", access_log=False)).run(sockets=[sock])
    else:
        with HTTPServer(("127.0.0.1", 0), Handler) as server:
            print(server.server_port, flush=True)
            server.serve_forever()

if __name__ == "__main__":
    main()
