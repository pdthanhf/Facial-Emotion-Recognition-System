from fastapi import FastAPI
import uvicorn
from core.securityConfig import setup_cors
from routers import dishRouter, dashboardRouter, aiRouter, reviewRouter, historyRouter

app = FastAPI(title="AI PRO Backend", description="Hệ thống Backend chuẩn Modular")

# Cấu hình bảo mật
setup_cors(app)

# Gắn các Router vào ứng dụng
app.include_router(dishRouter.router)
app.include_router(dashboardRouter.router)
app.include_router(aiRouter.router)
app.include_router(reviewRouter.router)
app.include_router(historyRouter.router)

@app.get("/")
def home():
    return {"message": "Backend AI kiến trúc Modular đang chạy ổn định!"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)