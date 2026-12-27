document.addEventListener("DOMContentLoaded", () => {
    const $ = (selector, root = document) => root.querySelector(selector);
    const languageBtn = $("#languageBtn");
    const themeBtn = $("#themeBtn");
    const menuBtn = $("#menuBtn");
    const navLinks = $("#navLinks");
    let language = localStorage.getItem("aivia-language") || "en";
    let theme = localStorage.getItem("aivia-theme") || "light";

    function t(key) {
        return window.translations?.[language]?.[key] || key;
    }

    function setLanguage(value) {
        if (!window.translations?.[value]) return;
        language = value;
        document.documentElement.lang = value;
        document.documentElement.dir = value === "ar" ? "rtl" : "ltr";
        document.querySelectorAll("[data-i18n]").forEach(el => {
            const value = t(el.dataset.i18n);
            if (value !== el.dataset.i18n) el.textContent = value;
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
            el.placeholder = t(el.dataset.i18nPlaceholder);
        });
        document.querySelectorAll("[data-i18n-aria-label]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
        });
        if (languageBtn) languageBtn.textContent = value === "en" ? "AR" : "EN";
        localStorage.setItem("aivia-language", value);
    }
    languageBtn?.addEventListener("click", () => setLanguage(language === "en" ? "ar" : "en"));

    function setTheme(value) {
        theme = value;
        document.body.classList.toggle("dark-mode", value === "dark");
        if (themeBtn) themeBtn.textContent = value === "dark" ? "☀" : "☾";
        localStorage.setItem("aivia-theme", value);
    }
    themeBtn?.addEventListener("click", () => setTheme(theme === "dark" ? "light" : "dark"));

    function closeMenu() {
        navLinks?.classList.remove("active");
        if (menuBtn) {
            menuBtn.textContent = "☰";
            menuBtn.setAttribute("aria-expanded", "false");
        }
    }
    menuBtn?.addEventListener("click", () => {
        const opened = navLinks?.classList.toggle("active");
        menuBtn.textContent = opened ? "✕" : "☰";
        menuBtn.setAttribute("aria-expanded", String(Boolean(opened)));
    });
    navLinks?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
    document.addEventListener("click", event => {
        if (navLinks && menuBtn && !navLinks.contains(event.target) && !menuBtn.contains(event.target)) closeMenu();
    });

    // Live search on fields and projects pages.
    function setupSearch(inputId, gridId, emptyId) {
        const input = document.getElementById(inputId);
        const grid = document.getElementById(gridId);
        const empty = document.getElementById(emptyId);
        if (!input || !grid) return;
        input.addEventListener("input", () => {
            const query = input.value.trim().toLocaleLowerCase();
            let visible = 0;
            grid.querySelectorAll(".searchable-item").forEach(card => {
                const haystack = (card.dataset.search + " " + card.textContent).toLocaleLowerCase();
                const match = haystack.includes(query);
                card.hidden = !match;
                if (match) visible++;
            });
            if (empty) empty.hidden = visible !== 0;
        });
    }
    setupSearch("fieldSearch", "fieldsGrid", "fieldsEmpty");
    setupSearch("projectSearch", "projectsGrid", "projectsEmpty");

    // Contact form: per-field validation and accessible feedback.
    const form = $("#contactForm");
    if (form) {
        const fields = [
            { id: "name", error: "nameError", message: "name_required" },
            { id: "email", error: "emailError", message: "email_required" },
            { id: "message", error: "messageError", message: "message_required" }
        ];
        const showError = (field, message) => {
            const input = document.getElementById(field.id);
            const error = document.getElementById(field.error);
            input?.classList.toggle("invalid", Boolean(message));
            input?.setAttribute("aria-invalid", String(Boolean(message)));
            if (error) error.textContent = message || "";
        };
        fields.forEach(field => {
            const input = document.getElementById(field.id);
            input?.addEventListener("input", () => showError(field, ""));
        });
        form.addEventListener("submit", event => {
            event.preventDefault();
            let valid = true;
            fields.forEach(field => {
                const value = document.getElementById(field.id)?.value.trim() || "";
                let error = "";
                if (!value) error = t(field.message);
                else if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = t("invalid_email");
                showError(field, error);
                if (error) valid = false;
            });
            const status = $("#formMessage");
            if (!valid) {
                if (status) { status.textContent = t("form_error"); status.className = "form-message error"; }
                return;
            }
            if (status) { status.textContent = t("form_success"); status.className = "form-message success"; }
            form.reset();
        });
    }

    const year = $("#currentYear");
    if (year) year.textContent = new Date().getFullYear();
    setLanguage(language);
    setTheme(theme);
});
