---
title: "Halfway there: 460,800 games behind us"
date: "2026-08-14"
announcement: "Round 480 closed exactly half the championship. What half a million games showed — and why the classical setup came out 562nd of 960."
draft: false
---

**Round 480 has been played, and exactly half the distance is behind us.** That is 460,800 games out of 921,600.

The shortest possible summary: **the position every classical game starts from ranks 562nd out of 960.** Below average.

### Why do this at all

In classical chess there is one starting position, and centuries of opening theory have grown up around it. In Fischer Random there are 960 positions, but both sides get the same one — mirrored — and nobody gets to choose: you play whatever came up.

We wanted an answer to a question neither format can give: **how much does the starting setup actually matter?**

To find out, you have to untie the two sides. Let White and Black pick their formation independently. Then every setup plays against every other one and earns an honest score.

### How the run works

No tricks in the scheme:

*   engine **Stockfish 15.1**, the same version for the whole tournament — otherwise the early rounds could not be compared with the late ones
*   time control **2 seconds per move** for both sides
*   **16 games in parallel**, 3–4 rounds per day
*   each of the 960 setups plays both as White and as Black — which is why the table has 1,920 entrants
*   no pair repeats: every "White setup against Black setup" combination is played exactly once

The project is open end to end. You can stand up your own copy, change the time control and get your own numbers.

### The caveats, which are the honest place to start

**Two seconds per move is a fast control.** Everything below is true for it. At a long control the picture may change: there would be more draws, and the spread between setups would most likely narrow.

**Every pair was played once.** The per-setup averages are reliable — each has 480 games behind it. But a single cell, "this setup against that one", is one result, and nothing can be concluded from it.

### White has it better here than in ordinary chess

Out of 460,800 games White won **121,579**, Black won **52,153**, and **287,067** ended in a draw.

White wins more than twice as often. In points that comes to 57.5% against 42.5%. In classical chess the first-move advantage is estimated more modestly, at roughly 54–55%.

We have no verified explanation for why it is larger here. A plausible guess: since the formations are independent, Black often ends up with a poor one and White has something to work with. But that is a guess, not a conclusion.

There is, however, nothing to blame the difference on: the same program plays both sides with the same time per move. No fatigue, no nerves, no difference in the strength of the opponents.

### The setup matters far more than people assume

Fischer Random is supposed to make all starting positions roughly equal. It does not. Here are the best and the worst setups for White:

![764 — 81.9% of points, first place](/img/w/RKNNBRQB.png#320x40)

![374 — 32.8% of points, last place](/img/w/NRBBKRNQ.png#320x40)

The first takes more than eight points out of ten, the second barely more than three. Same program, same time per move. The only thing that changes is the order of the pieces on the back rank.

For Black the picture is the same:

![386 — 67.1% of points, first place](/img/b/bqrbnnkr.png#320x40)

![246 — 19.6% of points, last place](/img/b/nrbbkqnr.png#320x40)

### Black has the right to choose — and it beats the first move

Since the two sides pick their formation independently, a question arises: which is worth more, the right to move first or a good choice?

The first move is worth about 15 points per hundred games. The gap between a good and a bad setup is about 50. **Three times as much.**

What that means at the board:

*   against Black's strongest setup White scores only **32.9%** — that is, White comes out losing
*   one setup in five as Black wins on average, even playing second

Put plainly, White's advantage is not handed out automatically here. Black, having chosen well, takes it away.

### The familiar setup is a solid mid-tabler

The one every classical game starts from:

![The classical setup for White](/img/w/RNBQKBNR.png#320x40)

![The classical setup for Black](/img/b/rnbqkbnr.png#320x40)

As White it is 549th of 960, as Black 574th, and in the combined table **562nd**. Below average on both counts.

So the entire body of opening theory that humanity has written over centuries grew up around a formation that is objectively inferior to more than half of the rest.

### A good formation is good in both colours

If a setup is strong, it is strong regardless of colour. Setup 386 is second as White and first as Black. Setup 764 is first as White and fourth as Black. And so on down the table: a setup's rank in one colour almost always predicts its rank in the other.

Here is 386 in both roles. Each rank is shown from its own player's side, which is why the pictures look mirrored — it is one and the same setup:

![386 as White, seen from White's side](/img/w/BQRBNNKR.png#320x40)

![386 as Black, seen from Black's side](/img/b/bqrbnnkr.png#320x40)

### The secret of strong setups is a king near the edge

We looked at what the best ones have in common. It came down to the king — and a setup has to be read **from its own player's side**, not by the letters on the board. What matters is not which file a piece stands on, but the shape the formation makes at its own edge.

If the king stands next to a corner rook — either edge, it makes no difference — the setup averages 65 points out of a hundred. If the king is in the centre, 55.

The reason is simple. In Fischer Random the king must stand between the rooks. So if it has taken the file next to a corner, a rook is necessarily standing in that very corner — castling is effectively done before the first move. Such a position does not have to spend time arranging its king; it can just play.

From there the shape gets more specific and the result climbs in steps:

*   rook in the corner, king beside it — **65.3** points out of a hundred (216 setups)
*   plus two knights next along — **73.8** (16 setups)
*   plus a bishop in the far corner — **78.8** (8 setups)

Three of the top ten setups for White are built exactly like that. Look at the start of each: rook, king, two knights — and a bishop off in the far corner.

![764 — 1st place](/img/w/RKNNBRQB.png#320x40)

![768 — 3rd place](/img/w/RKNNRQBB.png#320x40)

![752 — 10th place](/img/w/RKNNQRBB.png#320x40)

For Black exactly the same shape works, only it has to be counted from the eighth rank. The steps are the same: 50.5 points out of a hundred, then 59.1, then 63.7.

Hence a curious effect on the site: the top rows of the White table and the Black table look **identical**. The leading setup for Black is the mirror of the leader for White, and each player's strip is shown from that player's side of the board. The two reflections cancel out, and the same picture is what remains.

Just do not conclude from this that the strongest kings prefer different wings. Setup 764 played as Black stands fourth with 65.5 points against 67.1 for the leader — a difference smaller than the margin of error. Which of the two twins takes the top row is decided by chance, not by any property of the position.

### What a meeting of the two leaders looks like

Let us put the strongest setup for White against the strongest for Black and look at the whole board rather than a strip.

![The position through White's eyes](/img/board-white.png#400x400)

![The same position through Black's eyes](/img/board-black.png#400x400)

The two pictures match. This is not one image inserted twice: the position has **rotational symmetry**. Turn the board through 180° and it maps onto itself, only with the colours swapped. The rook on a1 lands where the rook on h8 was, the king on b1 where the king on g8 was, and so on for all sixteen pieces.

And it is a different kind of symmetry from the classical one. There the position is symmetric by reflection across the middle of the board: queen directly opposite queen, king opposite king. Here the pieces do not face each other — the white queen is on g1, the black one on b8, diagonally across the whole board. The kings have gone to opposite edges as well.

So when two equally strong formations meet, the position that results is of a fundamentally different cast from the one that has been studied for five hundred years.

### The mistake we made along the way

At first we got excited about something else. Read the best setup for White, **RKNNBRQB**, from right to left and you get **BQRBNNKR** — which is the best setup for Black. And the next pair matched too.

It looked like a discovery. It turned out to be symmetry.

Reflect the board left to right: the a-file becomes h, b becomes g. The rules of chess are unaffected, castling is still possible both ways. So the setup keeps exactly the same strength, merely turned inside out. And since all 960 setups together with their reflections belong to one and the same set, the equality of the twins follows automatically — there is nothing there to discover.

Something more interesting did come out of it, though. **All 960 setups split into exactly 480 mirror pairs**, and none coincides with itself. Which means the number of strategically distinct starting positions in Fischer Random is not 960 but half that — each one exists in two reflected copies.

![764 — 1st place for White](/img/w/RKNNBRQB.png#320x40)

![386 — its mirror and 2nd place](/img/w/BQRBNNKR.png#320x40)

### Why these numbers can be trusted

The mistake turned out to be useful.

Mirror twins are bound to be equal in substance. So the difference they actually show is a pure measure of randomness: how much the result "noises" over 480 games. We measured it — under four points per hundred games on average, against more than ten between two random setups.

And the gap between the best and the worst setup is nearly fifty points per hundred. Fifteen times the noise.

The differences between setups are real. This is not sampling luck.

### What comes next: chess.band

The engine tournament is half the plan. The other half is letting live people choose their setup. We are now building the playing site **chess.band**, and we have run straight into a fork in the road that we would like to discuss.

There are three ways to choose a setup, and the whole game changes depending on which one you take.

**Closed choice.** Both players pick in secret, the setups are revealed on move one, and from there it is ordinary chess. Everyone always plays their own formation, but blind — you need a setup that holds up against everything at once.

**Open choice.** White sets up and shows it, Black answers. This is closest to classical chess, where White announces the opening and Black picks a reply. Real preparation against a specific opponent appears, but Black loses some freedom: you end up playing not what you like but what suits what you have just seen.

**Fog of war.** The opponent's setup stays hidden for the whole game: instead of their pieces you see ordinary pawns, and you find out where the queen is only when it shows itself. You have to scout, paying for information in tempi.

The fork is not cosmetic. The numbers above show that the right to answer second is an advantage, and a substantial one. In the open mode it flows to Black, and the only question is whether that compensates for the first move or overshoots equality. We do not have a precise answer yet.

**A question for you.** Which is the more interesting game: closed choice, where each player pushes their own line, or open, where the second player answers the first? And would the open mode kill the variety — might it all collapse into a handful of memorised "choice and answer" pairs?

### What comes next in the tournament

Another 480 rounds and another 460,800 games lie ahead. The tournament is on pause right now — exactly at the halfway mark, while we settle the format of the playing site.

Everything is open: the standings and the results can be viewed on the site, and any game can be analysed with the engine right in your browser.

👉 Discuss and follow the experiment: [t.me/Chess960v2](https://t.me/Chess960v2)
