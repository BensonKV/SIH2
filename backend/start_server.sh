#!/bin/bash
# Script to start the FastAPI development server

echo "Starting Agri-Data Platform API server..."

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
    echo "Virtual environment activated"
fi

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

echo "Server started at http://localhost:8000"
echo "API documentation available at http://localhost:8000/docs"
