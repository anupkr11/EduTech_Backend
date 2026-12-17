import axios from "axios";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { readFileSync } from "node:fs";
import { parse } from "dotenv";

const token =
  process.env.RUNNER_TOKEN || parse(readFileSync(".env")).RUNNER_TOKEN;
if (!token) throw Error("Set RUNNER_TOKEN in the API and worker");
async function request(action, data) {
 const response=await axios.post("http://127.0.0.1:5000/api/programs/worker/"+action,data||{},{headers:{Authorization:token},proxy:false,maxRedirects:0,timeout:22000});
 if(response.status===200)return response.data;
}
function run({ language, source, stdin }) {
  return new Promise((resolve) => {
    const name = "edulearn-run-" + randomUUID();
    const child = spawn(
      "docker",
      [
        "run",
        "--rm",
        "-i",
        "--pull=never",
        "--name",
        name,
        "--network=none",
        "--read-only",
        "--user=65534:65534",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges",
        "--memory=384m",
        "--memory-swap=384m",
        "--cpus=1",
        "--pids-limit=64",
        "--ulimit",
        "fsize=8388608:8388608",
        "--tmpfs",
        "/tmp:exec,nosuid,nodev,size=32m,mode=1777",
        "--log-driver=none",
        "edulearn-runner:1",
      ],
      { windowsHide: true },
    );
    let output = "",
      stopped = false;
    function stop(message) {
      if (stopped) return;
      stopped = true;
      output = message;
      spawn("docker", ["rm", "-f", name], {
        windowsHide: true,
        stdio: "ignore",
      }).on("error", () => {});
    }
    const timer = setTimeout(() => stop("Time limit exceeded."), 15000);
    const collect = (text) => {
      if (stopped) return;
      output += text;
      if (output.length > 12000) stop("Output limit exceeded.");
    };
    child.stdout.setEncoding("utf8").on("data", collect);
    child.stderr.setEncoding("utf8").on("data", collect);
    child.on("error", () => {
      output = "Docker is unavailable.";
    });
    child.stdin.on("error", () => {});
    child.stdin.end(JSON.stringify({ language, source, stdin }));
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        ok: !stopped && code === 0,
        output: code === 125 ? "Compiler container unavailable." : output,
      });
    });
  });
}
for (;;) {
  try {
    const job = await request("next");
    if (job) await request("report", { id: job.id, ...(await run(job)) });
  } catch (error) {
    console.warn(error.message);
    await sleep(3000);
  }
}
