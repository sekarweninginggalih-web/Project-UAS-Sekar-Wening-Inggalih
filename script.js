/* ==============================
   1. AMBIL ELEMEN HTML
============================== */
const pages = document.querySelectorAll(".page");
const mapStops = document.querySelectorAll(".map-stop");
const stories = document.querySelectorAll(".story");

const startButton = document.getElementById("startButton");
const finishButton = document.getElementById("finishButton");
const backWelcomeButton = document.getElementById("backWelcomeButton");
const backToMapButton = document.getElementById("backToMapButton");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const returnMapButton = document.getElementById("returnMapButton");
const returnHomeButton = document.getElementById("returnHomeButton");

const storyTitle = document.getElementById("storyTitle");
const storyContent = document.getElementById("storyContent");
const visitedCount = document.getElementById("visitedCount");
const fairyGuide = document.getElementById("fairyGuide");
const fairyMessage = document.getElementById("fairyMessage");
const flowerLayer = document.getElementById("flowerLayer");

let currentIndex = -1;
const visited = new Set();

/* ==============================
   2. GANTI HALAMAN
============================== */
function showPage(pageId) {
    pages.forEach(page => page.classList.remove("active"));

    document.getElementById(pageId).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

startButton.addEventListener("click", () => {
    showPage("gardenPage");
});

backWelcomeButton.addEventListener("click", () => {
    showPage("welcomePage");
});

returnMapButton.addEventListener("click", () => {
    showPage("gardenPage");
});

returnHomeButton.addEventListener("click", () => {
    visited.clear();
    currentIndex = -1;

    mapStops.forEach(stop => stop.classList.remove("visited"));

    updateVisited();
    resetStory();
    showPage("welcomePage");
});

/* ==============================
   3. ACCORDION PENDIDIKAN
      DAN PRESTASI
============================== */
function createAccordion() {
    const items = storyContent.querySelectorAll(
        "#education .education-item, #achievement .education-item"
    );

    items.forEach(item => {
        const heading = item.querySelector("h3");

        if (!heading) return;
        if (item.querySelector(".accordion-button")) return;

        const button = document.createElement("button");
        button.className = "accordion-button";
        button.type = "button";
        button.textContent = heading.textContent;
        button.setAttribute("aria-expanded", "false");

        const content = document.createElement("div");
        content.className = "accordion-content";

        [...item.children].forEach(child => {
            if (child !== heading) {
                content.appendChild(child);
            }
        });

        heading.remove();
        item.append(button, content);

        button.addEventListener("click", () => {
            const isOpen = content.classList.contains("open");

            items.forEach(otherItem => {
                const otherContent =
                    otherItem.querySelector(".accordion-content");

                const otherButton =
                    otherItem.querySelector(".accordion-button");

                if (otherContent && otherButton) {
                    otherContent.classList.remove("open");
                    otherButton.setAttribute("aria-expanded", "false");
                }
            });

            if (!isOpen) {
                content.classList.add("open");
                button.setAttribute("aria-expanded", "true");
            }
        });
    });
}

/* ==============================
   4. BUKA CERITA DI PETA
============================== */
function openStory(index) {
    if (index < 0 || index >= stories.length) return;

    currentIndex = index;

    const story = stories[index];
    const stop = mapStops[index];

    storyTitle.textContent = story.dataset.title;

    // Tampilkan cerita yang dipilih
    storyContent.replaceChildren(story.cloneNode(true));

    // Hitung umur otomatis setelah cerita ditampilkan
    updateAge();

    // Buat accordion pada cerita yang tampil
    createAccordion();

    // Tandai tempat yang sudah dikunjungi
    visited.add(story.id);
    stop.classList.add("visited");

    updateVisited();

    // Pindahkan peri ke posisi tombol taman
    const stopStyle = getComputedStyle(stop);

    fairyGuide.style.left =
        stopStyle.getPropertyValue("--x").trim();

    fairyGuide.style.top =
        stopStyle.getPropertyValue("--y").trim();

    fairyMessage.textContent =
        `Kamu sedang mengunjungi ${story.dataset.title}.`;

    previousButton.disabled = index === 0;
    nextButton.disabled = index === stories.length - 1;

    showPage("gardenPage");
}

mapStops.forEach((stop, index) => {
    stop.addEventListener("click", () => openStory(index));
});

previousButton.addEventListener("click", () => {
    openStory(currentIndex - 1);
});

nextButton.addEventListener("click", () => {
    openStory(currentIndex + 1);
});

backToMapButton.addEventListener("click", resetStory);

/* ==============================
   5. KEMBALI KE PETA
============================== */
function resetStory() {
    currentIndex = -1;

    storyTitle.textContent = "Pilih tempat di peta";

    storyContent.innerHTML = `
        <p>Setiap tempat menyimpan bagian dari perjalanan hidupku.</p>
        <p>Klik ikon di peta untuk membuka ceritanya.</p>
    `;

    previousButton.disabled = true;
    nextButton.disabled = true;

    fairyMessage.textContent =
        "Hai! Klik salah satu tempat untuk memulai.";
}

/* ==============================
   6. HITUNG KUNJUNGAN
============================== */
function updateVisited() {
    visitedCount.textContent = visited.size;

    finishButton.disabled =
        visited.size !== stories.length;
}

finishButton.addEventListener("click", () => {
    if (visited.size === stories.length) {
        showPage("thankPage");
        createFlowers();
    }
});

/* ==============================
   7. HITUNG UMUR OTOMATIS
============================== */
function updateAge() {
    const birthDateInput = document.querySelector("#storyContent #birthDate");
    const ageDisplay = document.querySelector("#storyContent #age");
    const ageDetail = document.querySelector("#storyContent #ageDetail");

    if (!birthDateInput || !ageDisplay || !ageDetail) return;

    if (!birthDateInput.value) {
        ageDisplay.textContent = "—";
        ageDetail.textContent = "—";
        return;
    }

    const [year, month, day] = birthDateInput.value
        .split("-")
        .map(Number);

    const today = new Date();

    let years = today.getFullYear() - year;
    let months = today.getMonth() + 1 - month;
    let days = today.getDate() - day;

    if (days < 0) {
        months--;
        const previousMonth = new Date(
            today.getFullYear(),
            today.getMonth(),
            0
        );
        days += previousMonth.getDate();
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    ageDisplay.textContent = `${years} tahun`;
    ageDetail.textContent = `${months} bulan ${days} hari`;
}

// Mendeteksi perubahan kalender yang sedang ditampilkan
document.addEventListener("change", function(event) {
    if (event.target.matches("#storyContent #birthDate")) {
        updateAge();
    }
});

// ========================================
// TANGGAL OTOMATIS
// ========================================
function updateDate() {
    const today = new Date();

    const options = {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    };

    document.getElementById("digitalDate").textContent =
        "♡ " + today.toLocaleDateString("en-US", options) + " ♡";
}

updateDate();

/* ==============================
   8. JAM DIGITAL
============================== */
function updateClock() {
    const now = new Date();

    document.getElementById("digitalClock").textContent =
        now.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
}

updateClock();
setInterval(updateClock, 1000);

/* ==============================
   9. GANTI TEMA
============================== */
const themeButton = document.getElementById("themeButton");

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeButton.textContent =
        isDark ? "☀️ Tema Terang" : "🌙 Ganti Tema";
});

/* ==============================
   10. BUNGA BERHAMBURAN
============================== */
document.addEventListener("click", event => {
    const flowers = ["🌸", "🌷", "✨", "🌼", "🦋"];

    for (let i = 0; i < 8; i++) {
        const flower = document.createElement("span");

        flower.className = "floating-flower";
        flower.textContent =
            flowers[Math.floor(Math.random() * flowers.length)];

        flower.style.left = `${event.clientX}px`;
        flower.style.top = `${event.clientY}px`;

        const moveX = (Math.random() - 0.5) * 180;
        const moveY = (Math.random() - 0.5) * 180;

        flower.style.setProperty("--move-x", `${moveX}px`);
        flower.style.setProperty("--move-y", `${moveY}px`);

        flowerLayer.appendChild(flower);

        flower.addEventListener("animationend", () => {
            flower.remove();
        });
    }
});

/* ==============================
   11. BUNGA HALAMAN TERIMA KASIH
============================== */
function createFlowers() {
    for (let i = 0; i < 12; i++) {
        const flower = document.createElement("span");

        flower.className = "floating-flower";
        flower.textContent = ["🌸", "🌷", "✨", "🦋"][i % 4];

        flower.style.left = `${Math.random() * 100}%`;
        flower.style.top = `${60 + Math.random() * 35}%`;

        flower.style.setProperty(
            "--move-x",
            `${(Math.random() - 0.5) * 180}px`
        );

        flower.style.setProperty(
            "--move-y",
            `${-50 - Math.random() * 120}px`
        );

        flowerLayer.appendChild(flower);

        flower.addEventListener("animationend", () => {
            flower.remove();
        });
    }
}

/* ==============================
   12. FORM PESAN
============================== */
const messageForm = document.getElementById("messageForm");
const visitorName = document.getElementById("visitorName");
const visitorEmail = document.getElementById("visitorEmail");
const visitorMessage = document.getElementById("visitorMessage");
const formFeedback = document.getElementById("formFeedback");
const messageList = document.getElementById("messageList");

function getMessages() {
    try {
        return JSON.parse(
            localStorage.getItem("visitorMessages")
        ) || [];
    } catch {
        return [];
    }
}

function loadMessages() {
    messageList.replaceChildren();

    getMessages().forEach(message => {
        const item = document.createElement("li");

        item.textContent =
            `${message.name} (${message.email}): ${message.message}`;

        messageList.appendChild(item);
    });
}

messageForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = visitorName.value.trim();
    const email = visitorEmail.value.trim();
    const message = visitorMessage.value.trim();

    if (!name || !email || !message) {
        formFeedback.textContent =
            "Nama, email, dan pesan wajib diisi.";
        return;
    }

    if (name.length < 2 || message.length < 3) {
        formFeedback.textContent =
            "Nama minimal 2 karakter dan pesan minimal 3 karakter.";
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        formFeedback.textContent =
            "Format email belum benar. Contoh: nama@email.com";
        return;
    }

    const savedMessages = getMessages();

    savedMessages.push({
        name,
        email,
        message
    });

    localStorage.setItem(
        "visitorMessages",
        JSON.stringify(savedMessages)
    );

    messageForm.reset();

    formFeedback.textContent =
        "Pesan berhasil disimpan. Terima kasih! 💗";

    loadMessages();
});

loadMessages();
updateVisited();