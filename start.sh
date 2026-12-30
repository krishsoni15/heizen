#!/bin/bash
echo "Launching WebHarvest Local Mirror..."
if command -v node >/dev/null 2>&1; then
  echo "Running with Node.js on http://localhost:8080"
  node server.js 8080
elif command -v python3 >/dev/null 2>&1; then
  echo "Running with Python 3 on http://localhost:8080"
  python3 serve.py 8080
else
  echo "Error: Please install Node.js or Python to run this mirror locally."
fi
