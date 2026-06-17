# Field Notes AI Triage Engine — FastAPI + PyTorch + TensorFlow
FROM python:3.11-slim

# libgomp1 is required by both PyTorch and TensorFlow at runtime.
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /service

# Install dependencies first for better layer caching. CPU-only Torch wheels
# keep the image small; the package names still match requirements.txt.
COPY requirements.txt .
RUN pip install --upgrade pip \
    && pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt

# Copy the application package (training data/tests are not needed at runtime).
COPY app ./app

EXPOSE 8001

# A simple container healthcheck against the API's /health endpoint.
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8001/health').status==200 else 1)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
