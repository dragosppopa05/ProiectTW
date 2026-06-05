window.addEventListener("DOMContentLoaded", function() {
    let switchTema = document.getElementById("switch-tema");
    let temaIcon = document.getElementById("tema-icon");
    if (!switchTema || !temaIcon) return;

    function actualizeazaIcon() {
        if (document.body.classList.contains("dark")) {
            temaIcon.classList.remove("bi-sun-fill");
            temaIcon.classList.add("bi-moon-fill");
        }
        else {
            temaIcon.classList.remove("bi-moon-fill");
            temaIcon.classList.add("bi-sun-fill");
        }
    }

    if (localStorage.getItem("tema")) {
        switchTema.checked = true;
    }
    actualizeazaIcon();

    switchTema.onchange = function() {
        if (document.body.classList.contains("dark")) {
            document.body.classList.remove("dark");
            localStorage.removeItem("tema");
        }
        else {
            document.body.classList.add("dark");
            localStorage.setItem("tema", "dark");
        }
        actualizeazaIcon();
    }
}
);