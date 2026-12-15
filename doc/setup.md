# Локальный запуск Chess960v2

[К описанию проекта](../README.md) · [Схема и данные для пробы](../supabase/README.md)

## 1. Выберите режим

Для одной партии без базы выполните [пример из README](../README.md#попробуйте-сыграть-две-расстановки-друг-против-друга). Для просмотра своих результатов на сайте пройдите следующие шаги. Все пути в инструкции указаны от корня репозитория.

| Компонент | Проверенное окружение |
|---|---|
| Игровая программа | Go 1.27, минимальная версия из `go.mod` — 1.26 |
| Сайт | Node.js 26, pnpm 12.29.0, Next.js 16.5.1 |
| Хранилище | Supabase с PostgreSQL, Auth и REST API |

## 2. Подготовьте Supabase

1. Создайте отдельный проект Supabase или запустите свой локальный экземпляр.
2. Откройте SQL Editor и выполните [schema.sql](../supabase/schema.sql) целиком. Этот файл рассчитан на новый проект.
3. Для пробного тура выполните [seed.sql](../supabase/seed.sql). Он создаст 1 920 участников, один чемпионат и две ожидающие партии.
4. Узнайте адрес API, открытый ключ `anon` и серверный ключ `service_role` своего экземпляра. В примерах указан локальный адрес `http://127.0.0.1:54321`. Для Docker или облачного проекта подставьте свой адрес без суффикса `/rest/v1`.

Скопируйте шаблоны рядом с оригиналами и заполните значения.

| Шаблон | Имя рабочей копии | Содержимое |
|---|---|---|
| [server/game/.env.example](../server/game/.env.example) | `server/game/.env` | `SUPABASE_URL` и `SUPABASE_SERVICE_ROLE_KEY` |
| [server/web/.env.example](../server/web/.env.example) | `server/web/.env.local` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DEFAULT_CHAMPIONSHIP_ID` и `NEXT_PUBLIC_SITE_URL` |

Оба компонента должны обращаться к одному проекту. Серверный ключ оставьте только в `SUPABASE_SERVICE_ROLE_KEY`. Переменные с префиксом `NEXT_PUBLIC_` доступны браузеру. Если используете регистрацию, задайте в Supabase Auth адрес сайта `http://localhost:3003`.

## 3. Запустите сайт

В первом терминале из корня проекта выполните

```sh
cd server/web
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm dev
```

Откройте [русскую версию](http://localhost:3003/ru). При установке скрипт `postinstall` копирует JS и WASM из пакета `stockfish` в `public/stockfish/`. Если установка выполнялась без скриптов, запустите `pnpm run postinstall`. Для сборки Next.js потребуется доступ к шрифтам Google.

## 4. Запустите пробный тур

В `server/game` сделайте локальную копию [config.sample.json](../server/game/config.sample.json) с именем `config.json`. Проверьте поле `engine`. Это имя программы из `PATH` или путь к установленному UCI-движку. В Windows можно записать путь через прямые косые черты, например `C:/Chess/stockfish.exe`.

В новом проекте первый чемпионат обычно получает номер 1. Сверьте его со значением `championship_id` в `config.json` и `DEFAULT_CHAMPIONSHIP_ID` у сайта. Во втором терминале из корня проекта выполните

```sh
cd server/game
go run . -supabase
go run . -supabase
```

В примере `concurrent_matches` равен 1. За один запуск программа берёт одну ожидающую партию. Второй запуск меняет цвета благодаря второй записи в расписании. Если указать `concurrent_matches` больше 1, включится обработка тура с пересчётом коэффициента Бергера и экспортом таблицы в `rounds/`.

Откройте [результаты](http://localhost:3003/ru/results/all) и выберите партию. Проверьте переход к последнему ходу, разворот доски и анализ. [Контрольный SQL-запрос](../supabase/README.md#проверка-пробного-тура) покажет, записались ли результаты и история Эло.

## 5. Проверки перед сборкой

Из `server/game` выполните

```sh
go test ./...
go vet ./...
go build -o chess960v2 .
```

В Windows для исполняемого файла используйте имя `chess960v2.exe`. Модуль `berger` подключён локально. Его можно проверить из `server/game/berger` командами `go test ./...` и `go vet ./...`.

Из `server/web` выполните

```sh
pnpm peers check
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm start
```

Перед `pnpm start` освободите порт 3003, если на нём работает `pnpm dev`. При изменении публичных переменных пересоберите сайт.
