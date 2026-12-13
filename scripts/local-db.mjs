import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import EmbeddedPostgres from "embedded-postgres";

const execFileAsync = promisify(execFile);

const options = {
  databaseDir: "./.pgdata",
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: true,
  autoRehydrateSymlinks: true,
};

const command = process.argv[2] ?? "start";

async function start() {
  const pg = new EmbeddedPostgres(options);
  if (!existsSync("./.pgdata/PG_VERSION")) {
    console.log("Initialising local PostgreSQL cluster in ./.pgdata …");
    await pg.initialise();
  }
  await pg.start();
  try {
    await pg.createDatabase("gabes_fashion");
    console.log("Created database gabes_fashion.");
  } catch (error) {
    const code = error && typeof error === "object" ? error.code : undefined;
    if (code !== "42P04") console.log("Database already exists (or creation skipped).");
  }
  console.log("PostgreSQL is running at postgresql://postgres:postgres@localhost:5433/gabes_fashion");
  console.log("Keep this process open. Press Ctrl+C to stop.");

  const shutdown = async () => {
    console.log("Stopping local PostgreSQL …");
    await pg.stop().catch(() => undefined);
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  setInterval(() => {}, 1 << 30);
}

async function stop() {
  const packageJson = new URL(
    "../node_modules/@embedded-postgres/windows-x64/package.json",
    import.meta.url,
  );
  const pgCtl = new URL(
    "../node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe",
    import.meta.url,
  );
  if (!existsSync(pgCtl)) {
    console.error("Could not find local pg_ctl. Is embedded-postgres installed?");
    process.exit(1);
  }
  const dir = new URL("../.pgdata", import.meta.url);
  await execFileAsync(pgCtl, ["-D", dir.pathname.replace(/^\/([A-Za-z]:)/, "$1"), "-m", "fast", "stop"]).catch(
    () => console.log("Local PostgreSQL was not running."),
  );
  console.log("Local PostgreSQL stopped.");
  void packageJson;
}

if (command === "start") {
  start().catch((error) => {
    console.error(error);
    process.exit(1);
  });
} else if (command === "stop") {
  stop().catch((error) => {
    console.error(error);
    process.exit(1);
  });
} else {
  console.log("Usage: node scripts/local-db.mjs [start|stop]");
}
