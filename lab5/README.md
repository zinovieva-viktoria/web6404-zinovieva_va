# Математика и лапки — лабораторная работа №5

Сайт репетитора по математике (на основе лабораторной №4) с обработкой событий и асинхронными запросами на JavaScript.

## Как соответствует заданию

| Требование | Где реализовано | Лекция |
|---|---|---|
| Динамическая проверка формы при вводе, текстовые подсказки | `js/signup.js`: события `input`, `change`, `focus`, `blur`; под каждым полем подсказка, ошибка или «Всё в порядке»; счётчик символов в комментарии | 7. DOM/BOM: события, формы |
| Отправка формы после валидации POST-запросом | `js/signup.js` + `js/api.js` (`sendEnrollment`): `event.preventDefault()`, `FormData`, `fetch` с `method: "POST"` и JSON-телом на `/api/enroll` | 7. DOM/BOM: формы; 8. Async: Fetch |
| Асинхронный запрос за данными с обработкой ошибок | `js/services.js` + `js/api.js` (`fetchSlots`): таблица «Свободные окна» на `services.html`; цепочка `.then().catch().finally()`; проверка `response.ok`; таймаут через `AbortController` | 8. Async: Promise, Fetch |
| Периодическое получение данных | `js/services.js`: `setInterval` раз в 5 минут (`REFRESH_INTERVAL_MS`) | 8. Async: Event Loop |
| Серверная часть | [mock-json-server](https://github.com/ajoelp/mock-json-server), данные в `db.json` | — |

## Запуск

1. В папке `lab5` запустить сервер:

   ```
   npx mock-json-server db.json --port=8000
   ```


2. Открыть `index.html` в браузере через Live Server в VS 
