# Run Chess960v2 locally

[Project overview](../README.md) · [Database schema and demo data](../supabase/README.md)

## 1. Choose how to run Chess960v2

To [run a single game](../README.md#run-a-single-game) without a database, follow the example in the README. To play a demo round and view the results on your own site, follow the steps below. All paths are relative to the repository root.

| Component | Tested environment |
|---|---|
| Game runner | Go 1.27. The minimum version in `go.mod` is 1.26. |
| Website | Node.js 26, pnpm 12.29.0, Next.js 16.5.1 |
| Database and services | Supabase with PostgreSQL, Auth, and the REST API |

## 2. Set up Supabase

1. Create a new Supabase project or start a fresh local instance.
2. Open the SQL Editor and run [schema.sql](../supabase/schema.sql) in full. Run it only once on a new project.
3. For the demo round, run [seed.sql](../supabase/seed.sql). It creates 1,920 player entries, one championship, and two pending games.
4. Get the API URL, public `anon` key, and private `service_role` key for your instance. The examples use `http://127.0.0.1:54321`. For a Docker or hosted deployment, use your instance's base URL without the `/rest/v1` suffix.

Copy each template to the indicated path and fill in the values.

| Template | Local file | Variables |
|---|---|---|
| [server/game/.env.example](../server/game/.env.example) | `server/game/.env` | `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` |
| [server/web/.env.example](../server/web/.env.example) | `server/web/.env.local` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DEFAULT_CHAMPIONSHIP_ID`, and `NEXT_PUBLIC_SITE_URL` |

Point both components at the same Supabase project. Store the `service_role` key only in `SUPABASE_SERVICE_ROLE_KEY`. Variables prefixed with `NEXT_PUBLIC_` are visible to the browser. If you enable sign-ups, set the Site URL in Supabase Auth to `http://localhost:3003`.

## 3. Start the website

Open a terminal at the repository root and run these commands.

```sh
cd server/web
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm dev
```

Open the [English home page](http://localhost:3003/en). During installation, the `postinstall` script copies the JavaScript and WebAssembly files from the `stockfish` package to `public/stockfish/`. If you skipped installation scripts, run `pnpm run postinstall`. Next.js needs access to Google Fonts during the build.

## 4. Run the demo round

Copy [config.sample.json](../server/game/config.sample.json) to `server/game/config.json`. Set `engine` to the name of a UCI engine on your `PATH` or the path to its executable. On Windows, you can use forward slashes in the path, as in `C:/Chess/stockfish.exe`.

The first championship in a new project usually has ID 1. Make sure `championship_id` in `config.json` and `DEFAULT_CHAMPIONSHIP_ID` in `server/web/.env.local` both match the actual ID. Open a second terminal at the repository root and run the game runner twice.

```sh
cd server/game
go run . -supabase
go run . -supabase
```

The sample sets `concurrent_matches` to 1, so each run plays one pending game. The second game in the schedule reverses the colors. With `concurrent_matches` greater than 1, the runner processes games by round, recalculates Sonneborn–Berger scores, and exports the standings to `rounds/`.

Open the [results page](http://localhost:3003/en/results/all) and select a game. Try jumping to the last move, flipping the board, and starting the analysis engine. Use the [verification query](../supabase/README.md#verify-the-demo-round) to check that Supabase recorded both games and their Elo history.

## 5. Check and build both components

Run the following commands from `server/game`.

```sh
go test ./...
go vet ./...
go build -o chess960v2 .
```

On Windows, use `chess960v2.exe` as the output filename. To check the local `berger` module separately, run `go test ./...` and `go vet ./...` from `server/game/berger`.

Run the following commands from `server/web`. If `pnpm dev` is still running, stop it before starting the production server on port 3003.

```sh
pnpm peers check
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm start
```

Rebuild the website whenever you change a `NEXT_PUBLIC_` variable.
