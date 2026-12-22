"""Official SDK client -> local ARIA Worker source, no external calls or real credentials."""
import asyncio
import json
import subprocess
import uuid
import httpx
from a2a.client import A2AClient
from a2a.types import Message, MessageSendParams, Part, TextPart, Role, SendMessageRequest, SendMessageSuccessResponse, Task

async def test(url):
    token = "fixture-only-" + "x" * 40
    async with httpx.AsyncClient(timeout=5, trust_env=False) as http:
        rejected = await http.post(url, json={"jsonrpc": "2.0", "id": "test", "method": "message/send", "params": {}})
        assert rejected.status_code == 401
        print("PASS unauthenticated request denied")
        client = A2AClient(httpx_client=http, url=url)
        fixture = [{"worker_id":"worker-local","role":"Fictional analyst","primary_responsibilities":["reporting"],"utilization_pct":118,"delegated_permissions":["READ_REPORT"],"human_approval_required":True,"reporting_to":"test-lead"}]
        text = "ARIA: Synthetic fixture " + json.dumps(fixture)
        async def send(text):
            req = SendMessageRequest(id=str(uuid.uuid4()), params=MessageSendParams(message=Message(
                role=Role.user, message_id=str(uuid.uuid4()), parts=[Part(root=TextPart(text=text))])))
            response = await client.send_message(req, http_kwargs={"headers":{"Authorization":"Bearer "+token}})
            assert isinstance(response.root, SendMessageSuccessResponse), response
            task = response.root.result
            assert isinstance(task, Task) and task.status.state.value == "completed"
            assert task.artifacts and task.metadata["persistent"] is False
            return task
        result = await send(text)
        advisory = json.loads(result.artifacts[0].parts[0].root.text)
        assert advisory["synthetic"] is True and advisory["actions_taken"] == []
        assert advisory["workers"][0]["excess_pp"] == 18
        assert result.metadata["remoteEnforcement"] is False
        print("PASS SDK initiated workforce request, validated task and advisory")
        result = await send("Synthetic fictional HR onboarding case, review role clarity.")
        assert result.metadata["mode"] == "deterministic"
        assert result.history and result.history[0].role.value == "agent"
        print("PASS SDK initiated HR request, validated task and agent history")

if __name__ == "__main__":
    proc = subprocess.Popen(["node", "outreach/reference/worker-loopback.mjs"], stdout=subprocess.PIPE, text=True)
    try:
        port = int(proc.stdout.readline().strip())
        assert 0 < port < 65536
        asyncio.run(test(f"http://127.0.0.1:{port}/"))
    finally:
        proc.terminate()
        proc.wait(timeout=5)
