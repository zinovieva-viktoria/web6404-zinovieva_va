(function () {
    const form = document.getElementById("signup-form");
    const status = document.getElementById("form-status");
    const submitBtn = document.getElementById("submit-btn");
    const lessons = document.getElementById("lessons");
    const lessonsValue = document.getElementById("lessons-value");
    const dateInput = document.getElementById("date");
    const comment = document.getElementById("comment");
    const commentCounter = document.getElementById("comment-counter");

    const today = new Date();
    dateInput.min = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    // правила проверки: функция возвращает текст ошибки или "" 
    const validators = {
        name: function (field) {
            const value = field.value.trim();
            if (!value) return "Введите имя ученика.";
            if (value.length < 2) return "Имя слишком короткое: минимум 2 буквы.";
            if (!/^[A-Za-zА-Яа-яЁё\s-]+$/.test(value)) return "В имени могут быть только буквы, пробел и дефис.";
            return "";
        },
        phone: function (field) {
            const digits = field.value.replace(/\D/g, "");
            if (!digits) return "Введите номер телефона.";
            if (digits.length < 10) return "Не хватает цифр: введено " + digits.length + ", нужно 10 или 11.";
            if (digits.length > 11) return "Слишком много цифр: нужно 10 или 11.";
            if (digits.length === 11 && digits[0] !== "7" && digits[0] !== "8") {
                return "Номер из 11 цифр должен начинаться с 7 или 8.";
            }
            return "";
        },
        email: function (field) {
            const value = field.value.trim();
            if (!value) return "Введите адрес почты.";
            if (!value.includes("@")) return "В адресе не хватает символа @.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Адрес должен выглядеть так: name@example.com.";
            return "";
        },
        grade: function (field) {
            return field.selectedIndex > 0 ? "" : "Выберите класс из списка.";
        },
        date: function (field) {
            if (!field.value) return "Выберите дату первого занятия.";
            if (field.value < dateInput.min) return "Эта дата уже прошла. Выберите сегодня или позже.";
            return "";
        },
        consent: function (field) {
            return field.checked ? "" : "Нужно согласие на обработку данных.";
        },
    };

    const fieldNames = Object.keys(validators);

    function getErrorBox(field) {
        return form.querySelector('[data-error-for="' + field.name + '"]');
    }

    function getModifier(field) {
        if (field.tagName === "SELECT") return "select";
        if (field.tagName === "TEXTAREA") return "textarea";
        return "input";
    }

    // Показать результат проверки
    function showResult(field, errorText) {
        const box = getErrorBox(field);
        const mod = getModifier(field);

        field.classList.remove("form__" + mod + "--invalid", "form__" + mod + "--valid");
        if (field.type !== "checkbox") {
            field.classList.add("form__" + mod + (errorText ? "--invalid" : "--valid"));
        }

        box.classList.remove("form__error--hint");
        box.classList.toggle("form__error--ok", !errorText);
        box.textContent = errorText || "Всё в порядке";

        return !errorText;
    }

    function validateField(field) {
        return showResult(field, validators[field.name](field));
    }

    // Подсказка при входе в пустое поле
    function showHint(field) {
        const box = getErrorBox(field);
        const empty = field.type === "checkbox" ? !field.checked : !field.value;
        if (empty && field.dataset.hint) {
            box.textContent = field.dataset.hint;
            box.classList.remove("form__error--ok");
            box.classList.add("form__error--hint");
        }
    }

    // события полей 
    fieldNames.forEach((name) => {
        const field = form.elements[name];
        const isChoice = field.type === "checkbox" || field.tagName === "SELECT";

        // проверка во время ввода или сразу после выбора 
        field.addEventListener(isChoice ? "change" : "input", () => validateField(field));

        // подсказка при фокусе, проверка при потере фокуса
        field.addEventListener("focus", () => showHint(field));
        field.addEventListener("blur", () => validateField(field));
    });

    // В телефоне нельзя набрать буквы: лишние символы удаляются сразу
    form.elements.phone.addEventListener("input", (event) => {
        event.target.value = event.target.value.replace(/[^\d+()\-\s]/g, "");
    });

    // Значение ползунка рядом с подписью
    lessons.addEventListener("input", () => {
        lessonsValue.textContent = lessons.value;
    });

    // Счётчик символов в комментарии
    function updateCounter() {
        const left = comment.maxLength - comment.value.length;
        commentCounter.textContent = "Осталось символов: " + left;
        commentCounter.classList.toggle("form__error--ok", left > 50);
        commentCounter.classList.toggle("form__error--hint", left <= 50);
    }
    comment.addEventListener("input", updateCounter);
    updateCounter();

    // Отправляем!!!!!
    function setStatus(text, kind) {
        status.textContent = text;
        status.className = "form__status form__status--" + kind;
        status.hidden = false;
    }

    function clearFormMarks() {
        form.querySelectorAll(".form__error[data-error-for]").forEach((box) => {
            box.textContent = "";
            box.classList.remove("form__error--ok", "form__error--hint");
        });
        form.querySelectorAll("input, select, textarea").forEach((field) => {
            const mod = getModifier(field);
            field.classList.remove("form__" + mod + "--invalid", "form__" + mod + "--valid");
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        status.hidden = true;

        let firstInvalid = null;
        fieldNames.forEach((name) => {
            const field = form.elements[name];
            if (!validateField(field) && !firstInvalid) firstInvalid = field;
        });

        if (firstInvalid) {
            setStatus("Проверьте, пожалуйста, подсвеченные поля.", "error");
            firstInvalid.focus();
            return;
        }

        const data = new FormData(form);
        const enrollment = new Enrollment({
            name: data.get("name").trim(),
            phone: data.get("phone").trim(),
            email: data.get("email").trim(),
            grade: data.get("grade"),
            goal: data.get("goal"),
            date: data.get("date"),
            lessons: data.get("lessons"),
            comment: data.get("comment").trim(),
            consent: data.get("consent") === "on",
        });

        enrollment.printToConsole();

        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляю…";

        sendEnrollment(enrollment)
            .then(() => {
                setStatus("Спасибо, " + enrollment.name + "! Заявка отправлена, скоро свяжусь с вами.", "success");
                form.reset();
                lessonsValue.textContent = lessons.value;
                updateCounter();
                clearFormMarks();
            })
            .catch((error) => {
                console.error("Не удалось отправить заявку:", error);
                // данные в форме остаются, можно отправить ещё раз
                setStatus("Заявка не отправлена. " + error.message, "error");
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = "Отправить заявку";
            });
    });
})();
