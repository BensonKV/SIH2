# Python script to set up FastAPI backend structure
import os

# Create backend directory structure
backend_dirs = [
    "backend",
    "backend/app",
    "backend/app/models",
    "backend/app/routers", 
    "backend/app/services",
    "backend/app/core"
]

for dir_path in backend_dirs:
    os.makedirs(dir_path, exist_ok=True)
    print(f"Created directory: {dir_path}")

print("FastAPI backend directory structure created successfully!")
