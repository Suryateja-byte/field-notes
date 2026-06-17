"""Optional LangChain + AWS Bedrock action-plan generation.

This module is **optional** and is **not imported or called by the default
FastAPI service**. The base triage API (`/analyze-note`, `/batch-analyze`,
`/compare-models`, `/health`) works fully without LangChain, boto3, or any AWS
credentials.

When you choose to enable it, this module:

* builds a structured prompt (via LangChain's ``ChatPromptTemplate``) that asks
  a cloud LLM to expand a triaged note into a concrete action plan, and
* provides a thin factory for an AWS Bedrock Runtime client (via ``boto3``).

Nothing here reaches out to AWS on import or during prompt construction.
``build_action_messages`` and ``build_bedrock_payload`` are pure and offline.
Only an explicit call against the client returned by
``build_bedrock_runtime_client`` (e.g. ``invoke_model``) requires valid AWS
credentials and incurs cost.
"""

from __future__ import annotations

from typing import Any, Dict, List

import boto3
from langchain_core.prompts import ChatPromptTemplate

# Structured prompt: turn a triaged note into a concrete, owner-assigned plan.
TRIAGE_ACTION_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are an operations assistant for a field-notes triage system. "
            "Given a note and its triage result, produce a concise, concrete "
            "action plan: the single most important next step, the owner role "
            "responsible, and any follow-up checks. Be specific and avoid "
            "generic advice.",
        ),
        (
            "human",
            "Note: {note}\n"
            "Category: {category}\n"
            "Priority: {priority}\n"
            "Summary: {summary}\n\n"
            "Respond with a short action plan.",
        ),
    ]
)

# Default Bedrock model id; override per call if you use a different model.
DEFAULT_BEDROCK_MODEL_ID = "anthropic.claude-3-5-sonnet-20240620-v1:0"


def build_action_messages(
    note: str, category: str, priority: str, summary: str
) -> List[Any]:
    """Render :data:`TRIAGE_ACTION_PROMPT` into concrete chat messages.

    Pure and offline — no network call and no AWS credentials required. Returns
    a list of LangChain message objects (system + human).
    """
    return TRIAGE_ACTION_PROMPT.format_messages(
        note=note, category=category, priority=priority, summary=summary
    )


def build_bedrock_runtime_client(region_name: str = "us-east-1"):
    """Create an AWS Bedrock Runtime client via boto3.

    Optional. This only constructs the client object; boto3 resolves
    credentials lazily (environment, shared config, or IAM role) at call time,
    so building the client makes no network call and needs no credentials.
    Actually invoking a model (``client.invoke_model(...)``) does require valid
    AWS credentials and will incur cost.
    """
    return boto3.client("bedrock-runtime", region_name=region_name)


def build_bedrock_payload(
    messages: List[Any],
    model_id: str = DEFAULT_BEDROCK_MODEL_ID,
    max_tokens: int = 512,
) -> Dict[str, Any]:
    """Build a JSON-serializable Bedrock invoke payload from chat messages.

    Maps LangChain messages onto the Bedrock Anthropic Messages API shape. Pure
    and offline; the returned dict is what you would ``json.dumps`` into
    ``bedrock_runtime.invoke_model(body=...)``. System messages are hoisted into
    the top-level ``system`` field, as Bedrock expects.
    """
    system_parts: List[str] = []
    chat_messages: List[Dict[str, str]] = []
    for message in messages:
        msg_type = getattr(message, "type", "human")
        content = getattr(message, "content", "")
        if msg_type == "system":
            system_parts.append(content)
        else:
            role = "assistant" if msg_type == "ai" else "user"
            chat_messages.append({"role": role, "content": content})

    payload: Dict[str, Any] = {
        "modelId": model_id,
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": max_tokens,
        "messages": chat_messages,
    }
    if system_parts:
        payload["system"] = "\n\n".join(system_parts)
    return payload
