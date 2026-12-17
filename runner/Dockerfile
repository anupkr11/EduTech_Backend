FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 g++ openjdk-17-jdk-headless && rm -rf /var/lib/apt/lists/*
COPY run.py /opt/run.py
WORKDIR /tmp
USER 65534:65534
ENTRYPOINT ["python3","-I","/opt/run.py"]
