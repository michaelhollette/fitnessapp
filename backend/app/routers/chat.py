import uuid

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.routers.users import get_current_user_id
from app.services.context_builder import ContextBuilder
from app.services.llm import stream_chat_response
from pydantic import BaseModel

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatMessage(BaseModel):
    message: str


@router.post("/message")
async def chat(
    body: ChatMessage,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    context_builder = ContextBuilder(db, user_id, lookback_days=14)
    user_context = await context_builder.build_context()

    async def generate():
        async for text in stream_chat_response(body.message, user_context):
            escaped = text.replace("\n", "\\n")
            yield f"data: {escaped}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
