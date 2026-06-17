"""Offline tests for the optional LangChain + AWS Bedrock integration.

These tests exercise only the local, pure helpers. They make no AWS network
call and require no credentials; the Bedrock client factory is intentionally
not invoked here.
"""

import json

from app.langchain_aws_actions import (
    DEFAULT_BEDROCK_MODEL_ID,
    build_action_messages,
    build_bedrock_payload,
)

SAMPLE = "Customer reported repeated timeout errors after the latest deployment."


def test_build_action_messages_returns_prompt_messages():
    messages = build_action_messages(
        note=SAMPLE,
        category="infrastructure",
        priority="high",
        summary="Deployment issue causing repeated timeout errors.",
    )
    # System + human message.
    assert len(messages) == 2
    types = [getattr(m, "type", None) for m in messages]
    assert "system" in types
    assert "human" in types

    human = next(m for m in messages if getattr(m, "type", None) == "human")
    assert "infrastructure" in human.content
    assert "high" in human.content
    assert "timeout" in human.content


def test_build_bedrock_payload_is_serializable_dict():
    messages = build_action_messages(SAMPLE, "bug", "low", "A bug summary.")
    payload = build_bedrock_payload(messages)

    assert isinstance(payload, dict)
    assert payload["modelId"] == DEFAULT_BEDROCK_MODEL_ID
    assert payload["max_tokens"] > 0
    assert isinstance(payload["messages"], list) and payload["messages"]
    assert payload["messages"][0]["role"] == "user"
    # System content is hoisted to the top-level field.
    assert "system" in payload

    # Must be JSON-serializable for invoke_model(body=...) — no AWS call made.
    encoded = json.dumps(payload)
    assert "messages" in encoded
