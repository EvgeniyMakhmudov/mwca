# MWCA Demo

Браузерная 3D-демо-игра: игрок собирает мусор и относит его в устройства сбора.

Этот README описывает запуск **без установки Node.js на хост**: вся Node-разработка идет внутри Docker-контейнера, а код редактируется локально на хост-машине.

## Что используется в проекте

- `TypeScript`
- `Three.js`
- `Vite` (dev-сервер и сборка)
- `npm` (менеджер пакетов)

## Требования

- Docker Engine или Docker Desktop
- Браузер на хост-машине
- Git (если клонируете репозиторий)

## Структура разработки через Docker

- Исходники лежат на хосте в вашей папке проекта.
- Папка проекта монтируется в контейнер через bind mount.
- Vite запускается внутри контейнера и слушает `0.0.0.0:5173`.
- Порт контейнера пробрасывается на хост `5173:5173`.
- Вы открываете игру в браузере хоста: `http://localhost:5173`.
- При изменении файлов на хосте в браузере сразу работает HMR (горячая перезагрузка).

## Первый запуск с нуля (Linux/macOS)

1. Перейдите в папку проекта:

```bash
cd /path/to/mwca
```

2. Создайте volume для `node_modules` (чтобы не терять зависимости между перезапусками контейнера):

```bash
docker volume create mwca_node_modules
```

3. Запустите dev-контейнер:

```bash
docker run --rm -it \
  --name mwca-dev \
  -p 5173:5173 \
  -v "$PWD":/app \
  -v mwca_node_modules:/app/node_modules \
  -w /app \
  node:20-bookworm \
  bash -lc "npm install && npm run dev -- --host 0.0.0.0 --port 5173"
```

4. Откройте в браузере хоста:

```text
http://localhost:5173
```

## Повседневный запуск (после первого раза)

```bash
docker run --rm -it \
  --name mwca-dev \
  -p 5173:5173 \
  -v "$PWD":/app \
  -v mwca_node_modules:/app/node_modules \
  -w /app \
  node:20-bookworm \
  bash -lc "npm run dev -- --host 0.0.0.0 --port 5173"
```

`npm install` повторно нужен только если изменились зависимости в `package.json`.

## Как останавливать

- В терминале с контейнером нажмите `Ctrl+C`.
- Контейнер удалится автоматически из-за флага `--rm`.

## Сборка production внутри Docker

```bash
docker run --rm -it \
  -v "$PWD":/app \
  -v mwca_node_modules:/app/node_modules \
  -w /app \
  node:20-bookworm \
  bash -lc "npm run build"
```

После сборки результат будет в папке `dist/` на хосте.

## Предпросмотр production-сборки

```bash
docker run --rm -it \
  --name mwca-preview \
  -p 4173:4173 \
  -v "$PWD":/app \
  -v mwca_node_modules:/app/node_modules \
  -w /app \
  node:20-bookworm \
  bash -lc "npm run preview -- --host 0.0.0.0 --port 4173"
```

Открыть:

```text
http://localhost:4173
```

## Управление в игре

- `W A S D`: движение
- `Mouse`: обзор (клик по сцене захватывает курсор)
- `E`: взаимодействие (подбор/выброс)

## Частые проблемы

1. Порт `5173` занят.
Используйте другой порт, например `-p 5174:5173`, и откройте `http://localhost:5174`.

2. Браузер не открывает страницу.
Проверьте, что в команде есть `--host 0.0.0.0` и проброс порта `-p`.

3. После обновления `package.json` что-то не работает.
Запустите контейнер с `npm install` еще раз.
