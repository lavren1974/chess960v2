-- Необязательный пример для пустой схемы. Все позиции вычисляются здесь.
-- Две партии в одном туре, без записей пользователей и готовых результатов.
BEGIN;

DO $demo$
DECLARE
    n integer;
    back_rank text[];
    available integer[];
    light integer;
    dark integer;
    queen integer;
    knight_a integer;
    knight_b integer;
    placement text;
    tournament bigint;
BEGIN
    IF EXISTS (SELECT FROM public.sf_championships)
       OR EXISTS (SELECT FROM public.sf_agents) THEN
        RAISE EXCEPTION 'Demo requires empty sf_championships and sf_agents';
    END IF;

    -- Номер Chess960v2 равен индексу Шарнагла плюс один.
    FOR n IN 0..959 LOOP
        back_rank := array_fill(''::text, ARRAY[8]);
        light := 2 + 2 * (n % 4);
        dark := 1 + 2 * ((n / 4) % 4);
        back_rank[light] := 'B';
        back_rank[dark] := 'B';
        available := array_remove(array_remove(ARRAY[1,2,3,4,5,6,7,8], light), dark);

        queen := available[1 + (n / 16) % 6];
        back_rank[queen] := 'Q';
        available := array_remove(available, queen);

        -- Для двух коней существует десять пар полей из пяти свободных.
        SELECT i, j INTO knight_a, knight_b
        FROM generate_series(1, 4) AS a(i)
        CROSS JOIN LATERAL generate_series(i + 1, 5) AS b(j)
        ORDER BY i, j OFFSET (n / 96) LIMIT 1;
        back_rank[available[knight_a]] := 'N';
        back_rank[available[knight_b]] := 'N';
        available := array_remove(array_remove(available, available[knight_a]), available[knight_b]);
        back_rank[available[1]] := 'R';
        back_rank[available[2]] := 'K';
        back_rank[available[3]] := 'R';

        placement := array_to_string(back_rank, '');
        INSERT INTO public.sf_agents (id, sp_id, mini_fen, color)
        VALUES (1001 + n, 1 + n, placement, 'w'),
               (2001 + n, 1 + n, lower(placement), 'b');
    END LOOP;

    INSERT INTO public.sf_championships (name, total_games_expected)
    VALUES ('Chess960v2 Demo', 2)
    RETURNING id INTO tournament;

    -- № 386 и № 737 по очереди играют белыми.
    INSERT INTO public.sf_matches (championship_id, round, player_white, player_black)
    VALUES (tournament, 1, 1386, 2737),
           (tournament, 1, 1737, 2386);

    INSERT INTO public.sf_standings (championship_id, player_id)
    SELECT tournament, id FROM public.sf_agents WHERE sp_id IN (386, 737);
END
$demo$;

COMMIT;
