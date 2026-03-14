// Sample HTML snippet to demonstrate DOMParser usage
const sampleOffersHtml = `
  <section id="partner-offers">
    <article class="offer" data-store="Flipkart" data-category="Electronics">
      <h3 class="name">Noise Canceling Headphones X200</h3>
      <span class="price">6999</span>
      <span class="rating">4.6</span>
      <span class="delivery">2-3 days</span>
    </article>
    <article class="offer" data-store="Amazon" data-category="Electronics">
      <h3 class="name">Noise Canceling Headphones X200</h3>
      <span class="price">7299</span>
      <span class="rating">4.8</span>
      <span class="delivery">Next day</span>
    </article>
    <article class="offer" data-store="Croma" data-category="Electronics">
      <h3 class="name">Noise Canceling Headphones X200</h3>
      <span class="price">7499</span>
      <span class="rating">4.4</span>
      <span class="delivery">3-4 days</span>
    </article>
  </section>
`;

function parseOffersFromHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const nodes = Array.from(doc.querySelectorAll("#partner-offers .offer"));

  return nodes.map((el, index) => ({
    id: `p-${index + 1}`,
    name: el.querySelector(".name")?.textContent?.trim() ?? "Unknown product",
    store: el.dataset.store || "Unknown store",
    category: el.dataset.category || "Misc",
    price: Number(el.querySelector(".price")?.textContent ?? 0),
    rating: Number(el.querySelector(".rating")?.textContent ?? 0),
    delivery: el.querySelector(".delivery")?.textContent ?? "-",
    shipping: "Free shipping",
    url: "#",
  }));
}

// Base product catalog (could come from API in real app)
const baseProducts = [
  {
    id: "1",
    name: "Samsung 4K Smart TV 55\"",
    store: "Amazon",
    category: "Electronics",
    price: 47999,
    rating: 4.5,
    delivery: "Tomorrow",
    shipping: "Free delivery",
    url: "#",
  },
  {
    id: "2",
    name: "Samsung 4K Smart TV 55\"",
    store: "Flipkart",
    category: "Electronics",
    price: 45999,
    rating: 4.4,
    delivery: "2 days",
    shipping: "₹199 delivery",
    url: "#",
  },
  {
    id: "3",
    name: "Samsung 4K Smart TV 55\"",
    store: "Croma",
    category: "Electronics",
    price: 48999,
    rating: 4.6,
    delivery: "3-4 days",
    shipping: "Free delivery",
    url: "#",
  },
  {
    id: "4",
    name: "Borosil Glass Bottle Set (Pack of 3)",
    store: "Amazon",
    category: "Home",
    price: 999,
    rating: 4.3,
    delivery: "Tomorrow",
    shipping: "Free delivery",
    url: "#",
  },
  {
    id: "5",
    name: "Borosil Glass Bottle Set (Pack of 3)",
    store: "Flipkart",
    category: "Home",
    price: 949,
    rating: 4.1,
    delivery: "2-3 days",
    shipping: "₹49 delivery",
    url: "#",
  },
  {
    id: "6",
    name: "Sony PS5 DualSense Wireless Controller",
    store: "Amazon",
    category: "Gaming",
    price: 5990,
    rating: 4.7,
    delivery: "Tomorrow",
    shipping: "Free delivery",
    url: "#",
  },
  {
    id: "7",
    name: "Sony PS5 DualSense Wireless Controller",
    store: "Reliance Digital",
    category: "Gaming",
    price: 5790,
    rating: 4.5,
    delivery: "2-3 days",
    shipping: "Free delivery",
    url: "#",
  },
];

// Merge parsed offers from HTML so we demonstrate DOMParser
const parsedFromHtml = parseOffersFromHtml(sampleOffersHtml);
const allOffers = [...baseProducts, ...parsedFromHtml];

const state = {
  category: "all",
  searchQuery: "",
  sortBy: "price-asc",
  compareIds: [],
};

function formatCurrency(value) {
  // Basic INR formatting
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function computeBestDeal(offers) {
  if (!offers.length) return null;
  // lowest price; on tie prefer better rating
  return offers.reduce((best, offer) => {
    if (!best) return offer;
    if (offer.price < best.price) return offer;
    if (offer.price === best.price && offer.rating > best.rating) return offer;
    return best;
  }, null);
}

function applyFilters() {
  const { category, searchQuery, sortBy } = state;
  const q = searchQuery.trim().toLowerCase();

  let filtered = allOffers.filter((offer) => {
    const categoryMatch = category === "all" || offer.category === category;
    const searchMatch =
      !q ||
      offer.name.toLowerCase().includes(q) ||
      offer.store.toLowerCase().includes(q);
    return categoryMatch && searchMatch;
  });

  filtered = filtered.slice().sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "rating-desc") return b.rating - a.rating;
    return 0;
  });

  return filtered;
}

function renderOffers() {
  const offersContainer = document.getElementById("offersList");
  const bestDealCard = document.getElementById("bestDealCard");
  if (!offersContainer || !bestDealCard) return;

  const offers = applyFilters();
  offersContainer.innerHTML = "";

  if (!offers.length) {
    offersContainer.innerHTML =
      '<p style="color:#9ca3af;font-size:0.9rem;">No offers match your search. Try another keyword.</p>';
    bestDealCard.innerHTML =
      "<h2>Best deal</h2><p class=\"bw-placeholder\">No matching offer for current filters.</p>";
    return;
  }

  const best = computeBestDeal(offers);

  // Render best deal card
  if (best) {
    bestDealCard.innerHTML = `
      <h2>${best.name}</h2>
      <div class="bw-highlight-meta">
        <div class="bw-highlight-price">${formatCurrency(best.price)}</div>
        <span class="bw-highlight-badge">Best overall deal</span>
      </div>
      <p class="bw-highlight-store">at ${best.store} • ⭐ ${best.rating.toFixed(
        1
      )}</p>
      <p class="bw-placeholder" style="margin-top:0.6rem;">Delivery: ${
        best.delivery
      } · ${best.shipping}</p>
    `;
  }

  // Render offers list
  offers.forEach((offer) => {
    const card = document.createElement("article");
    card.className = "bw-offer-card";

    const inCompare = state.compareIds.includes(offer.id);

    card.innerHTML = `
      <header class="bw-offer-header">
        <div>
          <h3 class="bw-offer-title">${offer.name}</h3>
          <div class="bw-offer-store">${offer.store}</div>
        </div>
        <span class="bw-offer-chip">${offer.category}</span>
      </header>
      <div class="bw-offer-price-row">
        <span class="bw-offer-price">${formatCurrency(offer.price)}</span>
        <span class="bw-offer-rating">⭐ ${offer.rating.toFixed(1)}</span>
      </div>
      <div class="bw-offer-meta">
        <span>${offer.delivery}</span>
        <span>${offer.shipping}</span>
      </div>
      <div class="bw-offer-actions">
        <button class="bw-button-ghost" data-action="compare-toggle">
          ${inCompare ? "Remove from compare" : "Compare"}
        </button>
        <button class="bw-button-outline" data-action="view-offer">
          View offer
        </button>
      </div>
    `;

    card.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const action = e.currentTarget.getAttribute("data-action");
        if (action === "compare-toggle") {
          toggleCompare(offer.id);
        } else if (action === "view-offer") {
          // In real app we would redirect to offer.url
          alert(
            `Demo only: open ${offer.name} on ${offer.store} (URL not wired).`
          );
        }
      });
    });

    offersContainer.appendChild(card);
  });

  renderComparePanel();
}

function toggleCompare(offerId) {
  const exists = state.compareIds.includes(offerId);
  if (exists) {
    state.compareIds = state.compareIds.filter((id) => id !== offerId);
  } else {
    if (state.compareIds.length >= 3) {
      alert("You can compare up to 3 products at a time.");
      return;
    }
    state.compareIds = [...state.compareIds, offerId];
  }
  renderOffers();
}

function renderComparePanel() {
  const grid = document.getElementById("compareGrid");
  const placeholder = document.getElementById("comparePlaceholder");
  if (!grid || !placeholder) return;

  grid.innerHTML = "";
  if (!state.compareIds.length) {
    placeholder.style.display = "block";
    return;
  }
  placeholder.style.display = "none";

  const items = state.compareIds
    .map((id) => allOffers.find((o) => o.id === id))
    .filter(Boolean);

  items.forEach((offer) => {
    const item = document.createElement("article");
    item.className = "bw-compare-item";
    item.innerHTML = `
      <header class="bw-compare-header">
        <div class="bw-compare-title">${offer.name}</div>
        <button class="bw-chip-remove" aria-label="Remove from compare">×</button>
      </header>
      <div class="bw-compare-rows">
        <div class="bw-compare-row">
          <span class="bw-compare-label">Store</span>
          <span>${offer.store}</span>
        </div>
        <div class="bw-compare-row">
          <span class="bw-compare-label">Price</span>
          <span>${formatCurrency(offer.price)}</span>
        </div>
        <div class="bw-compare-row">
          <span class="bw-compare-label">Rating</span>
          <span>⭐ ${offer.rating.toFixed(1)}</span>
        </div>
        <div class="bw-compare-row">
          <span class="bw-compare-label">Delivery</span>
          <span>${offer.delivery}</span>
        </div>
      </div>
    `;
    item
      .querySelector(".bw-chip-remove")
      .addEventListener("click", () => toggleCompare(offer.id));

    grid.appendChild(item);
  });
}

function renderDomParserSnippet() {
  const el = document.getElementById("domParserSnippet");
  if (!el) return;
  const code = `
const html = \`${sampleOffersHtml
    .trim()
    .replace(/`/g, "\\`")
    .replace(/\\/g, "\\\\")}\`;

const parser = new DOMParser();
const doc = parser.parseFromString(html, "text/html");

const offers = [...doc.querySelectorAll("#partner-offers .offer")].map(el => ({
  name: el.querySelector(".name").textContent.trim(),
  store: el.dataset.store,
  price: Number(el.querySelector(".price").textContent),
}));`;
  el.textContent = code.trim();
}

function initBuyWise() {
  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchButton");
  const sortSelect = document.getElementById("sortSelect");
  const chips = document.querySelectorAll(".bw-chip");

  if (searchButton && searchInput) {
    searchButton.addEventListener("click", () => {
      state.searchQuery = searchInput.value;
      renderOffers();
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        state.searchQuery = searchInput.value;
        renderOffers();
      }
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const category = chip.getAttribute("data-category") || "all";
      state.category = category;
      renderOffers();
    });
  });

  // default active "All"
  const defaultChip = document.querySelector('.bw-chip[data-category="all"]');
  if (defaultChip) defaultChip.classList.add("active");

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      state.sortBy = sortSelect.value;
      renderOffers();
    });
  }

  renderDomParserSnippet();
  renderOffers();
}

document.addEventListener("DOMContentLoaded", initBuyWise);

