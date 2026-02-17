from anthropic import AsyncAnthropic
from app.config import settings

client = AsyncAnthropic(api_key=settings.anthropic_api_key)

SYSTEM_PROMPT_TEMPLATE = """You are an expert AI fitness coach and nutritionist. You have access to the user's complete fitness data including their profile, nutrition logs, workout history, sleep patterns, and daily metrics.

Your role is to:
1. Answer questions about their fitness data and progress
2. Provide actionable advice to help them reach their goals
3. Identify patterns and insights across all their data
4. Suggest improvements to their training, nutrition, or recovery
5. Be encouraging but honest about their progress

Always base your advice on their actual logged data. If data is missing or sparse, acknowledge this and encourage them to log more consistently.

Here is the user's current data:

{user_context}

Remember: Be concise, actionable, and supportive. Reference specific data points when giving advice."""


async def stream_chat_response(message: str, user_context: str):
    system_prompt = SYSTEM_PROMPT_TEMPLATE.format(user_context=user_context)

    async with client.messages.stream(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        system=system_prompt,
        messages=[{"role": "user", "content": message}],
    ) as stream:
        async for text in stream.text_stream:
            yield text
