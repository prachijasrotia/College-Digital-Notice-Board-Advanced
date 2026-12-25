const API_BASE = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("currentYear").textContent =
        new Date().getFullYear();

    loadNotices();
    loadEvents();

    document.getElementById("searchForm").addEventListener("submit", (e) => {
        e.preventDefault();

        const query = document.getElementById("noticeSearch").value.trim();

        if (query) {
            window.location.href =
                "notices.html?q=" + encodeURIComponent(query);
        } else {
            window.location.href = "notices.html";
        }
    });
});

async function loadNotices() {
    const container = document.getElementById("latestNotices");

    try {
        const response = await fetch(`${API_BASE}/notices`);

        if (!response.ok) throw new Error("Unable to load notices");

        const result = await response.json();
        const notices = Array.isArray(result)
            ? result
            : result.data || result.notices || [];

        document.getElementById("noticeCount").textContent = notices.length;

        if (!notices.length) {
            container.innerHTML = "<p class='loading'>No notices available yet.</p>";
            return;
        }

        container.replaceChildren();

        notices.slice(0, 3).forEach(notice => {
            const card = document.createElement("article");
            card.className = "notice-card";

            const label = document.createElement("span");
            label.className = "card-label";
            label.textContent = notice.category || "Announcement";

            const title = document.createElement("h3");
            title.textContent = notice.title || "Untitled Notice";

            const description = document.createElement("p");
            description.textContent =
                notice.description || notice.content || "View details for more information.";

            card.append(label, title, description);
            container.appendChild(card);
        });
    } catch (error) {
        document.getElementById("noticeCount").textContent = "0";
        container.innerHTML =
            "<p class='loading'>Notices will appear here when the backend is connected.</p>";
    }
}

async function loadEvents() {
    const container = document.getElementById("upcomingEvents");

    try {
        const response = await fetch(`${API_BASE}/events`);

        if (!response.ok) throw new Error("Unable to load events");

        const result = await response.json();
        const events = Array.isArray(result)
            ? result
            : result.data || result.events || [];

        document.getElementById("eventCount").textContent = events.length;

        if (!events.length) {
            container.innerHTML = "<p class='loading'>No upcoming events available.</p>";
            return;
        }

        container.replaceChildren();

        events.slice(0, 3).forEach(event => {
            const card = document.createElement("article");
            card.className = "event-card";

            const label = document.createElement("span");
            label.className = "card-label";
            label.textContent = event.date || "College Event";

            const title = document.createElement("h3");
            title.textContent = event.title || "Untitled Event";

            const description = document.createElement("p");
            description.textContent =
                event.description || "More event information coming soon.";

            card.append(label, title, description);
            container.appendChild(card);
        });
    } catch (error) {
        document.getElementById("eventCount").textContent = "0";
        container.innerHTML =
            "<p class='loading'>Events will appear here when the backend is connected.</p>";
    }
}