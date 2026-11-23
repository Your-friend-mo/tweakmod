const APPS = [
  {
    name: "Roblox",
    version: "9.9.9",
    packageName: "robloxmod_v9.9.9",
    colorA: "#00bfa5",
    colorB: "#1a237e",
    initials: "RB"
  },
  {
    name: "Gorilla Tag",
    version: "3.4.8",
    packageName: "gorillatag_v3.4.8",
    colorA: "#26a69a",
    colorB: "#2e7d32",
    initials: "GT"
  },
  {
    name: "Nulls Brawl",
    version: "7.8.1",
    packageName: "nullsbrawl_v7.8.1",
    colorA: "#7b1fa2",
    colorB: "#00bfa5",
    initials: "NB"
  },
  {
    name: "South Park: Phone Destroyer",
    version: "6.6.6",
    packageName: "southpark_v6.6.6",
    colorA: "#ef6c00",
    colorB: "#b71c1c",
    initials: "SP"
  },
  {
    name: "Tentacle Locker",
    version: "2.7",
    packageName: "tentlocker_v2.7",
    colorA: "#d81b60",
    colorB: "#4a148c",
    initials: "TL"
  },
  {
    name: "PokeMMO",
    version: "9.9.9",
    packageName: "pokemmo_v9.9.9",
    colorA: "#c62828",
    colorB: "#1565c0",
    initials: "PM"
  },
  {
    name: "Wuthering Waves",
    version: "3.0.3",
    packageName: "wutheringwaves_v3.0.3",
    colorA: "#00838f",
    colorB: "#263238",
    initials: "WW"
  },
  {
    name: "Love and Deepspace",
    version: "2.5.6",
    packageName: "loveanddeepspace_v2.5.6",
    colorA: "#3949ab",
    colorB: "#8e24aa",
    initials: "LD"
  },
  {
    name: "Minecraft PE",
    version: "1.21.4",
    packageName: "minecraftpe_v1.21.4",
    colorA: "#388e3c",
    colorB: "#4e342e",
    initials: "MC"
  },
  {
    name: "Subway Surfers",
    version: "3.36.0",
    packageName: "subwaysurfers_v3.36.0",
    colorA: "#0288d1",
    colorB: "#f9a825",
    initials: "SS"
  },
  {
    name: "Brawl Stars",
    version: "58.279",
    packageName: "brawlstars_v58.279",
    colorA: "#fbc02d",
    colorB: "#e65100",
    initials: "BS"
  },
  {
    name: "Livu",
    version: "8.0.6",
    packageName: "livumod_v8.0.6",
    colorA: "#ec407a",
    colorB: "#00acc1",
    initials: "LV"
  }
];

function createIconDataUri(initials, colorA, colorB) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${colorA}" />
          <stop offset="100%" stop-color="${colorB}" />
        </linearGradient>
      </defs>
      <rect width="160" height="160" rx="18" fill="url(#g)" />
      <rect x="8" y="8" width="144" height="144" rx="14" fill="none" stroke="rgba(227,249,246,0.22)" stroke-width="2" />
      <text x="80" y="96" text-anchor="middle" fill="#e3f9f6" font-family="Arial, sans-serif" font-size="54" font-weight="700" letter-spacing="1">${initials}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const appListEl = document.getElementById("app-list");
const emptyStateEl = document.getElementById("empty-state");
const searchInputEl = document.getElementById("search-input");
const searchFormEl = document.getElementById("search-form");

function renderApps(filterText = "") {
  const query = filterText.trim().toLowerCase();
  const filtered = APPS.filter((app) =>
    app.name.toLowerCase().includes(query)
  );

  appListEl.innerHTML = "";
  emptyStateEl.hidden = filtered.length > 0;

  filtered.forEach((app) => {
    const card = document.createElement("article");
    card.className = "app-element-row app-element-row-t";
    card.dataset.pName = app.packageName;

    const iconSrc = createIconDataUri(app.initials, app.colorA, app.colorB);

    card.innerHTML = `
      <div class="aer-t">
        <div class="aer-t-l-w">
          <img src="${iconSrc}" alt="${app.name} icon" class="app-element-icon" loading="lazy" />
        </div>
        <div class="aer-t-m-w">
          <h4 class="aer-title">${app.name}</h4>
        </div>
        <div class="aer-t-r-w">
          <button type="button" class="app-element-i-button">
            <span class="material-icons-two-tone button-icon">cloud_download</span>
            <span class="btn-label">Install</span>
          </button>
        </div>
      </div>
      <div class="aer-b">
        <div class="aer-latest">
          <span class="arel-label">Version:</span>
          <span class="arel-val">${app.version}</span>
          <span class="platform-icons" aria-label="Android and iOS">
            <i class="fab fa-android" aria-hidden="true"></i>
            <i class="fab fa-apple" aria-hidden="true"></i>
          </span>
        </div>
      </div>
    `;

    const installBtn = card.querySelector(".app-element-i-button");
    installBtn.addEventListener("click", () => startInstallSimulation(card, app, installBtn));

    appListEl.appendChild(card);
  });
}

function startInstallSimulation(card, app, button) {
  if (button.classList.contains("active") || button.classList.contains("done")) {
    return;
  }

  button.classList.add("active");
  button.disabled = true;
  button.innerHTML = `
    <span class="material-icons button-icon icon-spin">loop</span>
    <span class="btn-label">Installing</span>
  `;

  const progressWrap = document.createElement("div");
  progressWrap.className = "aer-proccessing-wrapper";
  progressWrap.innerHTML = `
    <div class="downloading-msg-wrapper">
      <span>Preparing <span class="d-m-an-v">${app.packageName}</span></span>
      <span class="progress-pct">0%</span>
    </div>
    <div class="download-loadbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="download-loadbar-fill"></div>
    </div>
  `;
  card.appendChild(progressWrap);

  const fillEl = progressWrap.querySelector(".download-loadbar-fill");
  const pctEl = progressWrap.querySelector(".progress-pct");
  const msgEl = progressWrap.querySelector(".downloading-msg-wrapper span:first-child");
  const barEl = progressWrap.querySelector(".download-loadbar");

  let progress = 0;
  const timer = setInterval(() => {
    progress += Math.floor(Math.random() * 14) + 6;
    if (progress >= 100) {
      progress = 100;
      clearInterval(timer);

      fillEl.style.width = "100%";
      pctEl.textContent = "100%";
      barEl.setAttribute("aria-valuenow", "100");
      msgEl.innerHTML = `Ready: <span class="d-m-an-v">${app.name} v${app.version}</span>`;

      button.classList.remove("active");
      button.classList.add("done");
      button.innerHTML = `
        <span class="material-icons button-icon">check_circle</span>
        <span class="btn-label">Ready</span>
      `;
      return;
    }

    if (progress > 60) {
      msgEl.innerHTML = `Verifying <span class="d-m-an-v">${app.packageName}</span>`;
    } else if (progress > 25) {
      msgEl.innerHTML = `Unpacking <span class="d-m-an-v">${app.packageName}</span>`;
    }

    fillEl.style.width = `${progress}%`;
    pctEl.textContent = `${progress}%`;
    barEl.setAttribute("aria-valuenow", String(progress));
  }, 220);
}

searchInputEl.addEventListener("input", (event) => {
  renderApps(event.target.value);
});

searchFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  renderApps(searchInputEl.value);
});

renderApps();
