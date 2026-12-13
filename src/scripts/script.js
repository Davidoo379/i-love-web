// MARK: PAGE TRANSITIONS
// Cross-document view transitions: the day card you click grows into the
// day page, and shrinks back into the same card when you go back.
// The CSS side lives in style.css under "PAGE TRANSITIONS".
//
// This file is loaded in <head> without `defer`, because the `pagereveal`
// listener has to exist before the first frame of the new page is painted.

const SOURCE_KEY = "vt-source";

// Every link on this page that points at one specific day.
function dayLinks(path) {
    return [...document.querySelectorAll('a[href*="-Day-"]')]
        .filter((link) => new URL(link.href).pathname === path);
}

// A card grows as a whole; any other link (ranking, timeline) grows itself.
function morphTarget(link) {
    return link.querySelector(".card") || link;
}

function setNames(el, on) {
    el.style.viewTransitionName = on ? "detail" : "";
    const tab = el.matches(".card") && el.querySelector("h2");
    if (tab) tab.style.viewTransitionName = on ? "day-tab" : "";
}

// A day can show up several times on the home page (favorite, ranking,
// timeline), so remember which of those links was actually clicked.
function pickLink(path) {
    const links = dayLinks(path);
    let index = 0;
    try {
        const saved = JSON.parse(sessionStorage.getItem(SOURCE_KEY));
        if (saved && saved.page === location.pathname && saved.path === path) {
            index = saved.index;
        }
    } catch {}
    return links[index] || links[0];
}

function isDayPage() {
    return document.querySelector(".day-detail") !== null;
}

document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href*="-Day-"]');
    if (!link) return;
    const path = new URL(link.href).pathname;
    try {
        sessionStorage.setItem(SOURCE_KEY, JSON.stringify({
            page: location.pathname,
            path,
            index: dayLinks(path).indexOf(link),
        }));
    } catch {}
});

// Leaving a list page for a day: name the clicked card so it can grow.
window.addEventListener("pageswap", (event) => {
    if (!event.viewTransition || !event.activation || isDayPage()) return;
    const link = pickLink(new URL(event.activation.entry.url).pathname);
    if (!link) return;
    const el = morphTarget(link);
    setNames(el, true);
    event.viewTransition.finished.finally(() => setNames(el, false));
});

// Arriving back on a list page from a day: name that card so it can shrink.
window.addEventListener("pagereveal", (event) => {
    if (!event.viewTransition || isDayPage()) return;
    const from = window.navigation?.activation?.from?.url;
    if (!from) return;
    const link = pickLink(new URL(from).pathname);
    if (!link) return;
    const el = morphTarget(link);
    setNames(el, true);
    event.viewTransition.finished.finally(() => setNames(el, false));
});
