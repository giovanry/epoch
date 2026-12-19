from __future__ import annotations

from typing import Any
import httpx

OLLAMA_CHAT_URL = "http://127.0.0.1:11434/api/chat"


async def forward_ollama_chat(payload: dict[str, Any]) -> dict[str, Any]:
    """Forward study assistant chat messages to a local Ollama server."""
    body = {
        "model": payload.get("model") or "llama3.2",
        "messages": payload.get("messages") or [],
        "stream": False,
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        res = await client.post(OLLAMA_CHAT_URL, json=body)
        res.raise_for_status()
        return res.json()
