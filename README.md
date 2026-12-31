# NestJS Pre Demo Day — CI

Реальный минимальный проект NestJS с TypeScript, Jest и JWT. Матрица `.github/workflows/ci.yml` запускает одинаковые шаги на Node.js 22 и 24 через `actions/setup-node` с npm cache. Входной файл приложения — `src/main.ts`, проверка `GET /health` возвращает `{ "status": "ok" }`.

## Локальная проверка

```bash
npm ci
npm run build
# Git Bash / Linux / macOS: сгенерировать временный ключ для локального запуска тестов.
JWT_SECRET="$(node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))")" npm test
```

Тесты подписывают JWT и проверяют его с ключом из переменной окружения; токен с другим временным ключом отклоняется. Фактический ключ и JWT в консоль не выводятся.

Чтобы запустить приложение (Git Bash / Linux / macOS), можно сгенерировать новый временный секрет при старте:

```bash
JWT_SECRET="$(node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))")" npm start
```

Затем открыть `http://localhost:3000/health`.

## GitHub Actions — шаги для настоящего запуска

1. Создать репозиторий GitHub и загрузить содержимое проекта, включая `package-lock.json` и `.github/workflows/ci.yml`. Не загружать `.env`, `node_modules` или `dist`.
2. В GitHub открыть **Settings → Secrets and variables → Actions → New repository secret**. Название: `JWT_SECRET`. Значение: собственное случайное длинное значение для тестового проекта. Не вводить его в README, код, workflow или переписку.
3. На вкладке **Actions** выбрать **NestJS CI**, выполнить **Run workflow**, дождаться успешного завершения обоих jobs `Node 22` и `Node 24`.
4. Запустить workflow ещё раз с тем же `package-lock.json`. В шаге настройки Node проверить, что восстановлен npm cache. Фиксировать фактическое время установки зависимостей и/или длительность jobs, а не предполагать, что повторный запуск обязательно быстрее.
5. В журнале `Test JWT with CI secret` убедиться, что все тесты зелёные и что значения ключа нет в логе. GitHub Secrets и команда `::add-mask::` обеспечивают маскирование; workflow специально не печатает секрет. Отметку `***` или другой вид маски можно заявить только после фактического просмотра GitHub Actions.

## Результаты GitHub Actions — 31.12.2026

Оба запуска выполнены вручную после настройки `JWT_SECRET` на одном коммите `c0d7d81` с неизменным package-lock.json. На Node 22 и Node 24 сборка и все 3 Jest-теста успешны в обоих запусках (4 зелёных job). В первом запуске npm cache hit: false, во втором: true на обеих версиях Node.

| Job | Первый run: npm ci / total | Второй run: npm ci / total | Cache hit (run 1 / run 2) |
|---|---:|---:|---|
| Node 22 | 4,38 с / 11,06 с | 3,25 с / 10,21 с | false / true |
| Node 24 | 4,38 с / 11,21 с | 1,85 с / 6,64 с | false / true |

Время измерено по UTC-меткам журнала каждого job: npm ci — от начала шага установки до начала сборки; total — от первой до последней записи журнала. Повторная установка ускорилась на 1,13 с (Node 22) и 2,53 с (Node 24).

- [Репозиторий](https://github.com/uktamfozilov5-prog/testProject)
- [Первый успешный запуск №3 — cache miss](https://github.com/uktamfozilov5-prog/testProject/actions/runs/53009146817)
- [Второй успешный запуск №4 — cache hit](https://github.com/uktamfozilov5-prog/testProject/actions/runs/53009228994)
- [Node 22 — журнал второго запуска](https://github.com/uktamfozilov5-prog/testProject/actions/runs/53009228994/job/164134574045)
- [Node 24 — журнал второго запуска](https://github.com/uktamfozilov5-prog/testProject/actions/runs/53009228994/job/164134574319)

В фактических журналах всех четырёх job значение переменной окружения скрыто GitHub: `JWT_SECRET: ***`. Сам ключ не включён в репозиторий, workflow, README или текст задания.
