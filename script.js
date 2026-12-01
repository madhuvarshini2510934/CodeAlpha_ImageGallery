// ---------- Data ----------
// Thumbnails use w=700, the lightbox loads the larger w=1600 version.
const photo = (id, w) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

const images = [
    // Mountains
    { id: "photo-1464822759023-fed622ff2c3b", category: "mountains",  title: "Snow-Capped Peaks" },
    { id: "photo-1454496522488-7a8e488e8606", category: "mountains",  title: "Alpine Panorama" },
    { id: "photo-1464278533981-50106e6176b1", category: "mountains",  title: "Above the Clouds" },
    // Beaches
    { id: "photo-1507525428034-b723cf961d3e", category: "beaches",    title: "Turquoise Shores" },
    { id: "photo-1519046904884-53103b34b206", category: "beaches",    title: "Ocean Coastline" },
    { id: "photo-1473116763249-2faaef81ccda", category: "beaches",    title: "Quiet Sands" },
    // Forests
    { id: "photo-1448375240586-882707db888b", category: "forests",    title: "Evergreen Canopy" },
    { id: "photo-1441974231531-c6227db76b6e", category: "forests",    title: "Sunlit Woods" },
    { id: "photo-1511497584788-876760111969", category: "forests",    title: "Lush Woodland" },
    // Landscapes
    { id: "photo-1470252649378-9c29740c9fa8", category: "landscapes", title: "Golden Sunrise" },
    { id: "photo-1500530855697-b586d89ba3ee", category: "landscapes", title: "Open Countryside" },
    { id: "photo-1470770841072-f978cf4d019e", category: "landscapes", title: "Lakeside Cabin" }
].map(img => ({
    ...img,
    thumb: photo(img.id, 700),
    full: photo(img.id, 1600),
    alt: `${img.title} - ${img.category} photograph`
}));

// ---------- Elements ----------
const gallery = document.getElementById("gallery");
const resultCount = document.getElementById("resultCount");
const filterButtons = document.querySelectorAll(".filter");
const themeToggle = document.getElementById("themeToggle");

const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lbImage");
const lbTitle = document.getElementById("lbTitle");
const lbCounter = document.getElementById("lbCounter");
const lbSpinner = document.getElementById("lbSpinner");
const lbClose = document.getElementById("lbClose");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");

let currentImages = images;
let currentIndex = 0;
let lastFocused = null;

// ---------- Gallery ----------
function displayImages(category) {
    currentImages = category === "all"
        ? images
        : images.filter(img => img.category === category);

    gallery.innerHTML = "";

    currentImages.forEach((image, index) => {
        const card = document.createElement("button");
        card.className = "card";
        card.type = "button";
        card.style.setProperty("--i", index);
        card.setAttribute("aria-label", `Open ${image.title}`);

        const img = document.createElement("img");
        img.src = image.thumb;
        img.alt = image.alt;
        img.loading = "lazy";
        img.addEventListener("load", () => img.classList.add("loaded"));
        img.addEventListener("error", () => card.classList.add("broken"));

        const overlay = document.createElement("div");
        overlay.className = "overlay";
        overlay.innerHTML = `<strong>${image.title}</strong><span>${image.category}</span>`;

        card.append(img, overlay);
        card.addEventListener("click", () => openLightbox(index));
        gallery.appendChild(card);
    });

    const n = currentImages.length;
    resultCount.textContent = `Showing ${n} ${n === 1 ? "photo" : "photos"}`;
}

// ---------- Lightbox ----------
function showImage(index, animate = true) {
    currentIndex = (index + currentImages.length) % currentImages.length;
    const image = currentImages[currentIndex];

    lbTitle.textContent = image.title;
    lbCounter.textContent = `${currentIndex + 1} / ${currentImages.length}`;

    if (animate) lbImage.classList.add("fading");
    lbSpinner.classList.add("active");

    const loader = new Image();
    loader.onload = loader.onerror = () => {
        lbImage.src = image.full;
        lbImage.alt = image.alt;
        lbImage.classList.remove("fading");
        lbSpinner.classList.remove("active");
    };
    loader.src = image.full;

    // Preload neighbours so next/prev feels instant
    [currentIndex + 1, currentIndex - 1].forEach(i => {
        const n = currentImages[(i + currentImages.length) % currentImages.length];
        new Image().src = n.full;
    });
}

function openLightbox(index) {
    lastFocused = document.activeElement;
    showImage(index, false);
    lightbox.classList.add("show");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    lbClose.focus();
}

function closeLightbox() {
    lightbox.classList.remove("show");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused) lastFocused.focus();
}

const nextImage = () => showImage(currentIndex + 1);
const previousImage = () => showImage(currentIndex - 1);

lbClose.addEventListener("click", closeLightbox);
lbNext.addEventListener("click", nextImage);
lbPrev.addEventListener("click", previousImage);

// Click on the dark background closes it
lightbox.addEventListener("click", e => {
    if (e.target === lightbox) closeLightbox();
});

// Keyboard: arrows, Escape, and keep Tab focus inside the lightbox
document.addEventListener("keydown", e => {
    if (!lightbox.classList.contains("show")) return;

    if (e.key === "ArrowRight") nextImage();
    else if (e.key === "ArrowLeft") previousImage();
    else if (e.key === "Escape") closeLightbox();
    else if (e.key === "Tab") {
        const focusable = [lbClose, lbPrev, lbNext];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// Touch swipe for phones
let touchStartX = 0;
lightbox.addEventListener("touchstart", e => {
    touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

lightbox.addEventListener("touchend", e => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 50) {
        diff < 0 ? nextImage() : previousImage();
    }
}, { passive: true });

// ---------- Filters ----------
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
        displayImages(button.dataset.category);
    });
});

// ---------- Dark mode ----------
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.firstElementChild.textContent = theme === "dark" ? "☀️" : "🌙";
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }

applyTheme(
    savedTheme ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
);

themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
});

// ---------- Init ----------
displayImages("all");