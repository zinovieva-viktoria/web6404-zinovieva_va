const API_BASE = "http://localhost:8000";
const REQUEST_TIMEOUT_MS = 8000;

/* Понятный текст ошибки для пользователя */
function errorToMessage(error) {
    if (error.name === "AbortError") return "Сервер слишком долго не отвечает.";
    if (error instanceof SyntaxError) return "Сервер вернул некорректный ответ.";
    if (error instanceof TypeError) return "Не удалось связаться с сервером. Проверьте, что он запущен.";
    return error.message;
}

function request(path, options) {
    options = options || {};

    // прерывает запрос, если сервер молчит слишком долго
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    options.signal = controller.signal;

    return fetch(API_BASE + path, options)
        .then((response) => {
            if (!response.ok) {
                throw new Error("Сервер ответил ошибкой " + response.status + ".");
            }
            return response.json();
        })
        .then((body) => body.data)
        .catch((error) => {
            throw new Error(errorToMessage(error));
        })
        .finally(() => clearTimeout(timer));
}

/* Получить свободные окна для занятий  */
function fetchSlots() {
    return request("/api/slots");
}

/* Отправить заявку на занятие */
function sendEnrollment(enrollment) {
    return request("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enrollment),
    });
}
