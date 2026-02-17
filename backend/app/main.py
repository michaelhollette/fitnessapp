from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, users, nutrition, workouts, sleep, metrics, chat

app = FastAPI(title="Fitness AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(nutrition.router)
app.include_router(workouts.router)
app.include_router(sleep.router)
app.include_router(metrics.router)
app.include_router(chat.router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}
