import { spawn } from "node:child_process"

const apiTarget = new URL(process.env.API_PROXY_TARGET?.trim() || "http://localhost:5001")
const children = []

if (["localhost", "127.0.0.1"].includes(apiTarget.hostname)) {
  // PORT belongs to the website, so the API needs its own.
  children.push(
    spawn("node", ["--watch", "server.js"], {
      cwd: "backend",
      stdio: "inherit",
      env: { ...process.env, PORT: apiTarget.port },
    }),
  )
}

children.push(spawn("next", ["dev"], { stdio: "inherit" }))

const stop = () => children.forEach((child) => child.kill())
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
children.forEach((child) => child.on("exit", stop))
