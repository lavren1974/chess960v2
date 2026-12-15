# Chess960v2 database

[Project overview](../README.md) · [Local setup guide](../doc/setup.md)

In a new Supabase project, open the SQL Editor and run [schema.sql](schema.sql). To try the demo round, run [seed.sql](seed.sql) next. The schema contains no user data, passwords, or championship results.

The schema relies on `auth.users`, `auth.uid()`, and the `anon`, `authenticated`, and `service_role` roles provided by Supabase. It creates the application objects in the `public` schema in a single transaction. If your database already contains `sf_*` tables, you will need a separate migration.

## Tables

| Table | Data |
|---|---|
| `sf_championships` | Championship name, dates, status, and expected number of games |
| `sf_agents` | Starting position number, color, back rank, and current Elo rating |
| `sf_matches` | Round, players, completion status, result, and PGN for each game |
| `sf_standings` | Each player's results, points, and Sonneborn–Berger score for a championship |
| `sf_elo_history` | Each player's rating before and after each game |
| `sf_profiles` | Each user's name and preferred language |
| `sf_agent_favorites` | Each user's favorite starting positions |

All tables use row-level security (RLS). Anyone can read tournament data. Users can view and edit their own profiles and manage their own favorites. The game runner and server-side operations on the website use the `service_role` role.

If the `supabase_realtime` publication exists, the schema adds `sf_matches`, `sf_standings`, and `sf_agents` to it.

## Position numbers and scheduling

Chess960v2 numbers each position by adding one to its Scharnagl index. Each of the 960 starting positions has two entries in `sf_agents`, one for each color. For position `n` from 1 to 960, White has `id = 1000 + n` and Black has `id = 2000 + n`.

The `mini_fen` field stores the eight back-rank pieces from the a-file to the h-file. For example, the standard chess position is #519.

| Color | `id` | `mini_fen` |
|---|---:|---|
| White | 1519 | `RNBQKBNR` |
| Black | 2519 | `rnbqkbnr` |

The demo script generates every starting position and schedules two games between #386 and #737, one with each position as White. The script stops if `sf_agents` or `sf_championships` already contains any rows.

To create your own schedule, insert a row into `sf_championships` and add one row per game to `sf_matches`. Set `championship_id`, `round`, `player_white`, and `player_black` for each game. A pending game has `status = false`. Set the championship ID and round range in the game runner's configuration to match your schedule.

To reproduce the first championship format, schedule 960 rounds of 960 games each. Each ordered pair of White and Black starting positions must occur exactly once.

## Verify the demo round

Run this query in the SQL Editor after seeding the database and after each game.

```sql
SELECT c.id, c.name,
       count(m.id) AS scheduled,
       count(*) FILTER (WHERE m.status AND m.pgn IS NOT NULL) AS completed,
       (SELECT count(*) FROM public.sf_elo_history e
        WHERE e.championship_id = c.id) AS elo_rows
FROM public.sf_championships c
LEFT JOIN public.sf_matches m ON m.championship_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
```

| Stage | scheduled | completed | elo_rows |
|---|---:|---:|---:|
| After running `seed.sql` | 2 | 0 | 0 |
| After the first game | 2 | 1 | 2 |
| After both games | 2 | 2 | 4 |

When a game ends, the runner updates `sf_matches.status`. The organizer sets the championship status and end time separately.
