"use strict";

const elements = {
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
    secondsWrap: document.getElementById("secondsWrap"),
    period: document.getElementById("period"),
    date: document.getElementById("date"),
    greeting: document.getElementById("greeting"),
    timezone: document.getElementById("timezone"),
    year: document.getElementById("year"),
    format24: document.getElementById("format24"),
    format12: document.getElementById("format12"),
    secondsToggle: document.getElementById("secondsToggle"),
};

const state = {
    is24Hour: true,
    showSeconds: true,
    lastDate: "",
};

const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
elements.timezone.textContent = timezone || "Local time";

function getTimeParts(date) {
    const formatter = new Intl.DateTimeFormat(
        state.is24Hour ? "en-GB" : "en-US",
        {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: state.is24Hour ? "h23" : "h12",
        }
    );

    return Object.fromEntries(
        formatter.formatToParts(date).map(({ type, value }) => [type, value])
    );
}

function updateGreeting(date) {
    const hour = date.getHours();

    if (hour >= 5 && hour < 12) {
        elements.greeting.textContent = "A FRESH START";
    } else if (hour >= 12 && hour < 17) {
        elements.greeting.textContent = "ENJOY THE PRESENT";
    } else if (hour >= 17 && hour < 21) {
        elements.greeting.textContent = "SLOW DOWN A LITTLE";
    } else {
        elements.greeting.textContent = "A MOMENT FOR YOURSELF";
    }
}

function updateDate(date) {
    const dateKey = [date.getFullYear(), date.getMonth(), date.getDate()].join("-");

    if (dateKey === state.lastDate) {
        return;
    }

    state.lastDate = dateKey;
    elements.date.textContent = new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(date);

    elements.year.textContent = `© ${date.getFullYear()}`;
    updateGreeting(date);
}

function updateClock() {
    const now = new Date();
    const parts = getTimeParts(now);

    elements.hours.textContent = parts.hour;
    elements.minutes.textContent = parts.minute;
    elements.seconds.textContent = parts.second;
    elements.period.textContent = state.is24Hour ? "" : (parts.dayPeriod || "");

    updateDate(now);
}

function setFormat(is24Hour) {
    state.is24Hour = is24Hour;

    elements.format24.classList.toggle("active", is24Hour);
    elements.format12.classList.toggle("active", !is24Hour);
    elements.format24.setAttribute("aria-pressed", String(is24Hour));
    elements.format12.setAttribute("aria-pressed", String(!is24Hour));

    updateClock();
}

function setSecondsVisibility(visible) {
    state.showSeconds = visible;
    elements.secondsWrap.classList.toggle("hidden", !visible);
    elements.secondsToggle.setAttribute("aria-pressed", String(visible));
    updateClock();
}

elements.format24.addEventListener("click", () => setFormat(true));
elements.format12.addEventListener("click", () => setFormat(false));
elements.secondsToggle.addEventListener("click", () => {
    setSecondsVisibility(!state.showSeconds);
});

setFormat(true);
setSecondsVisibility(true);
updateClock();

function scheduleNextUpdate() {
    const delay = 1000 - (Date.now() % 1000);

    window.setTimeout(() => {
        updateClock();
        scheduleNextUpdate();
    }, delay);
}

scheduleNextUpdate();
