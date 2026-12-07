(function () {
    const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

    const wrap = document.getElementById("slots-wrap");
    const tbody = document.getElementById("slots-body");
    const message = document.getElementById("slots-message");
    const updated = document.getElementById("slots-updated");
    const retryBtn = document.getElementById("slots-retry");

    let hasData = false; 
    let lastTime = "";   
    let loading = false; 

    function setMessage(text, kind) {
        message.textContent = text;
        message.className = "slots__message";
        if (kind) message.classList.add("slots__message--" + kind);
        message.hidden = !text;
    }

    function createCell(text) {
        const cell = document.createElement("td");
        cell.className = "slots__cell";
        cell.textContent = text;
        return cell;
    }

    function createSeatsCell(seats) {
        const cell = document.createElement("td");
        cell.className = "slots__cell";

        const badge = document.createElement("span");
        badge.className = "slots__badge";
        badge.classList.add(seats > 0 ? "slots__badge--free" : "slots__badge--full");
        badge.textContent = seats > 0 ? "Мест: " + seats : "Мест нет";

        cell.append(badge);
        return cell;
    }

    // Строки собираем и добавляем в таблицу одним действием
    function render(slots) {
        const fragment = document.createDocumentFragment();

        slots.forEach((slot) => {
            const row = document.createElement("tr");
            row.className = "slots__row";
            row.append(
                createCell(slot.day),
                createCell(slot.time),
                createCell(slot.format),
                createSeatsCell(slot.seats)
            );
            fragment.append(row);
        });

        tbody.innerHTML = "";
        tbody.append(fragment);
    }

    function loadSlots() {
        if (loading) return;
        loading = true;
        retryBtn.disabled = true;
        if (!hasData) setMessage("Загружаю расписание…", "info");

        fetchSlots()
            .then((slots) => {
                if (!Array.isArray(slots)) {
                    throw new Error("Сервер прислал данные в неожиданном формате.");
                }
                render(slots);
                hasData = true;
                lastTime = new Date().toLocaleTimeString("ru-RU");
                updated.textContent = "Обновлено в " + lastTime;
                updated.classList.remove("slots__updated--error");
                wrap.hidden = slots.length === 0;
                if (slots.length) {
                    setMessage("");
                } else {
                    setMessage("Свободных окон пока нет.", "info");
                }
            })
            .catch((error) => {
                console.error("Не удалось получить расписание:", error);
                if (hasData) {
                    setMessage("");
                    updated.textContent = "Не удалось обновить, показаны данные от " + lastTime;
                    updated.classList.add("slots__updated--error");
                } else {
                    // Данных ещё нет: вместо пустой таблицы показываем сообщение
                    wrap.hidden = true;
                    setMessage(error.message, "error");
                }
            })
            .finally(() => {
                loading = false;
                retryBtn.disabled = false;
            });
    }

    retryBtn.addEventListener("click", loadSlots);

    setInterval(loadSlots, REFRESH_INTERVAL_MS);

    loadSlots();
})();
