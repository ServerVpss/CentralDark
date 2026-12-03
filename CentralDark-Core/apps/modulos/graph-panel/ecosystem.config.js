import path from "node:path";
import { fileURLToPath } from "node:url";

const cwd = process.env.CENTRALDARK_GRAPH_PANEL_DIR || path.dirname(fileURLToPath(import.meta.url));

export default {
  apps: [
    {
      name: "graph-panel",
      script: "server.js",
      cwd,
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        PORT: "3030"
      },
      max_memory_restart: "300M",
      out_file: "logs/pm2-out.log",
      error_file: "logs/pm2-error.log",
      merge_logs: true,
      time: true
    }
  ]
};
