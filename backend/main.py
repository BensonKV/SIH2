# Main FastAPI application
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
# from .routers import farmers, weather, soil

# Create FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="API for the Agri-Data Platform - Managing farmer profiles and agricultural data",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from . import farmers as farmers_module
from . import weather as weather_module  
from . import soil as soil_module

app.include_router(farmers_module.router, prefix=settings.API_V1_STR)
app.include_router(weather_module.router, prefix=settings.API_V1_STR)
app.include_router(soil_module.router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to Agri-Data Platform API",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "agri-data-platform-api"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)