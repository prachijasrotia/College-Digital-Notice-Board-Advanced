
const STORAGE_KEY = "ksit_college_notices";

const sampleNotices = [
    {
        id: 1,
        title: "Internal Assessment Examination Schedule",
        category: "Examination",
        date: "2026-12-20",
        description: "Students are informed to check the examination schedule and prepare accordingly.",
        attachment: ""
    },
    {
        id: 2,
        title: "Semester Registration Notice",
        category: "Academic",
        date: "2026-12-18",
        description: "All students are requested to complete their semester registration within the deadline.",
        attachment: ""
    },
    {
        id: 3,
        title: "Technical Event Announcement",
        category: "Events",
        date: "2026-12-15",
        description: "Students are invited to participate in upcoming technical events.",
        attachment: ""
    },
    {
        id: 4,
        title: "Library Timings Update",
        category: "General",
        date: "2026-12-12",
        description: "Please follow the updated library timings.",
        attachment: ""
    }
];

function loadNotices() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : sampleNotices;
    } catch (error) {
        console.error(error);
        return sampleNotices;
    }
}

let notices = loadNotices();

const noticeList = document.getElementById("noticeList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const noticeModal = document.getElementById("noticeModal");
const detailsModal = document.getElementById("detailsModal");
const noticeForm = document.getElementById("noticeForm");

function saveNotices() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notices));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function renderNotices() {
    const search = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;

    let filtered = notices.filter(notice => {
        const matchesSearch =
            notice.title.toLowerCase().includes(search) ||
            notice.description.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || notice.category === category;

        return matchesSearch && matchesCategory;
    });

    filtered.sort((a, b) => {
        return sortFilter.value === "oldest"
            ? a.date.localeCompare(b.date)
            : b.date.localeCompare(a.date);
    });

    noticeList.innerHTML = "";

    document.getElementById("emptyMessage").hidden =
        filtered.length !== 0;

    document.getElementById("resultCount").textContent =
        `${filtered.length} notices`;

    filtered.forEach(notice => {
        const card = document.createElement("article");
        card.className = "notice-card";

        const attachment = notice.attachment
            ? `<a href="${escapeHTML(notice.attachment)}" target="_blank" rel="noopener noreferrer">Open attachment</a>`
            : "";

        card.innerHTML = `
            <span class="category">${escapeHTML(notice.category)}</span>
            <h3>${escapeHTML(notice.title)}</h3>
            <p class="notice-date">${formatDate(notice.date)}</p>
            <p>${escapeHTML(notice.description.substring(0, 120))}</p>

            <div class="card-actions">
                <button data-action="view" data-id="${notice.id}">View</button>
                <button data-action="edit" data-id="${notice.id}">Edit</button>
                <button class="delete-btn" data-action="delete" data-id="${notice.id}">Delete</button>
                ${attachment}
            </div>
        `;

        noticeList.appendChild(card);
    });

    updateStatistics();
}

function updateStatistics() {
    document.getElementById("totalCount").textContent = notices.length;

    document.getElementById("academicCount").textContent =
        notices.filter(n => n.category === "Academic").length;

    document.getElementById("examCount").textContent =
        notices.filter(n => n.category === "Examination").length;

    document.getElementById("eventCount").textContent =
        notices.filter(n => n.category === "Events").length;
}

function openAddModal() {
    noticeForm.reset();
    document.getElementById("noticeId").value = "";
    document.getElementById("modalTitle").textContent = "Add New Notice";
    noticeModal.hidden = false;
}

function editNotice(id) {
    const notice = notices.find(n => n.id === id);
    if (!notice) return;

    document.getElementById("noticeId").value = notice.id;
    document.getElementById("noticeTitle").value = notice.title;
    document.getElementById("noticeCategory").value = notice.category;
    document.getElementById("noticeDate").value = notice.date;
    document.getElementById("noticeDescription").value = notice.description;
    document.getElementById("noticeAttachment").value = notice.attachment;

    document.getElementById("modalTitle").textContent = "Edit Notice";
    noticeModal.hidden = false;
}

function viewNotice(id) {
    const notice = notices.find(n => n.id === id);
    if (!notice) return;

    const attachment = notice.attachment
        ? `<a href="${escapeHTML(notice.attachment)}" target="_blank" rel="noopener noreferrer">Open attachment</a>`
        : "No attachment available.";

    document.getElementById("noticeDetails").innerHTML = `
        <span class="category">${escapeHTML(notice.category)}</span>
        <h2>${escapeHTML(notice.title)}</h2>
        <p class="notice-date">${formatDate(notice.date)}</p>
        <p class="details-description">${escapeHTML(notice.description)}</p>
        ${attachment}
    `;

    detailsModal.hidden = false;
}

function deleteNotice(id) {
    const notice = notices.find(n => n.id === id);
    if (!notice) return;

    if (!confirm(`Delete "${notice.title}"?`)) return;

    notices = notices.filter(n => n.id !== id);

    saveNotices();
    renderNotices();
}

document.getElementById("addNoticeBtn")
    .addEventListener("click", openAddModal);

document.getElementById("closeModalBtn")
    .addEventListener("click", () => noticeModal.hidden = true);

document.getElementById("cancelBtn")
    .addEventListener("click", () => noticeModal.hidden = true);

document.getElementById("closeDetailsBtn")
    .addEventListener("click", () => detailsModal.hidden = true);

searchInput.addEventListener("input", renderNotices);
categoryFilter.addEventListener("change", renderNotices);
sortFilter.addEventListener("change", renderNotices);

noticeList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "view") viewNotice(id);
    if (button.dataset.action === "edit") editNotice(id);
    if (button.dataset.action === "delete") deleteNotice(id);
});

noticeForm.addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("noticeId").value;
    const title = document.getElementById("noticeTitle").value.trim();
    const category = document.getElementById("noticeCategory").value;
    const date = document.getElementById("noticeDate").value;
    const description = document.getElementById("noticeDescription").value.trim();
    const attachment = document.getElementById("noticeAttachment").value.trim();

    if (!title || !date || !description) {
        alert("Please fill all required fields.");
        return;
    }

    if (attachment && !/^https?:\/\//i.test(attachment)) {
        alert("Enter a valid HTTP or HTTPS attachment URL.");
        return;
    }

    const data = {
        id: id ? Number(id) : Date.now(),
        title,
        category,
        date,
        description,
        attachment
    };

    if (id) {
        notices = notices.map(n => n.id === Number(id) ? data : n);
    } else {
        notices.push(data);
    }

    saveNotices();
    noticeModal.hidden = true;
    noticeForm.reset();
    renderNotices();

    alert(id ? "Notice updated!" : "Notice added!");
});

renderNotices();
