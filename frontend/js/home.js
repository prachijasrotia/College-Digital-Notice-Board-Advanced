
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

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
        const { data: notices, error } = await db
            .from("notices")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        document.getElementById("noticeCount").textContent = notices.length;

        if (!notices.length) {
            container.innerHTML =
                "<p class='loading'>No notices available yet.</p>";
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
                notice.description || notice.content ||
                "View details for more information.";

            card.append(label, title, description);
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Notice loading error:", error);
        document.getElementById("noticeCount").textContent = "0";
        container.innerHTML =
            "<p class='loading'>Unable to load notices.</p>";
    }
}

async function loadEvents() {
    const container = document.getElementById("upcomingEvents");

    try {
        const { data: events, error } = await db
            .from("events")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        document.getElementById("eventCount").textContent = events.length;

        if (!events.length) {
            container.innerHTML =
                "<p class='loading'>No upcoming events available.</p>";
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
        console.error("Event loading error:", error);
        document.getElementById("eventCount").textContent = "0";
        container.innerHTML =
            "<p class='loading'>Unable to load events.</p>";
    }
}
