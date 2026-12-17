# Local playground

This is a single-worker development setup. Only enrolled users can run programs. Keep the API bound to loopback and restrict any preview link to trusted testers. Containers share the Docker host kernel. Use a dedicated isolated execution service before opening enrollment to the public.

1. Install the backend dependencies with `npm ci`. Set a random 32-byte hex `RUNNER_TOKEN` in the backend's ignored .env file. Keep it out of frontend builds and version control.
2. Start the API with that environment on 127.0.0.1 port 5000. The frontend Compose configuration accepts the backend .env via the --env-file flag.
3. From the backend root run `docker build -t edulearn-runner:1 runner` and `node runner/worker.js`. Restart the worker after a reboot. Stop with Ctrl+C.

The worker polls the API over loopback, then passes source and input through stdin to a fresh non-root container. The API has no Docker socket. The container has no network, host mounts or credentials. Each run gets a read-only root filesystem, a 32 MiB temporary directory, one CPU, 384 MiB memory and up to 64 processes. Compilation has 7 seconds and execution has 3 seconds. Combined output is capped at 12,000 characters.

Use Main for Java 17. Python 3, Node.js and C++17 also accept standard input. Free runs are separate from graded JavaScript expressions. Programs and input are not saved to the database. The queue accepts one active job. Overlapping requests receive a busy response and offline workers leave graded exercises available.
