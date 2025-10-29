document.addEventListener("DOMContentLoaded", async () => {
  const themeSelect = document.getElementById("theme-select");
  const body = document.body;

  const settings = await chrome.storage.sync.get(["theme"]);
  if (settings.theme) {
    themeSelect.value = settings.theme;
    body.className = `theme-${settings.theme}`;
  }

  themeSelect.addEventListener("change", async (e) => {
    const newTheme = e.target.value;
    await chrome.storage.sync.set({ theme: newTheme });
    body.className = `theme-${newTheme}`;
  });

  await checkAIAvailability();

  const featureCards = document.querySelectorAll(".feature-card");
  featureCards.forEach((card) => {
    card.addEventListener("click", () => {
      card.style.transform = "scale(0.95)";
      setTimeout(() => {
        card.style.transform = "";
      }, 150);
    });

    card.addEventListener("mouseenter", () => {
      card.style.transform = "translateY(-2px) scale(1.02)";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
});

async function checkAIAvailability() {
  const statusBadge = document.getElementById("status-badge");
  const statusIcon = document.getElementById("status-icon");
  const statusText = document.getElementById("status-text");

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, { action: "checkAI" });
    
    if (response && response.available) {
      updateStatus(true, statusBadge, statusIcon, statusText);
    } else {
      updateStatus(false, statusBadge, statusIcon, statusText);
    }
  } catch (error) {
    updateStatus(false, statusBadge, statusIcon, statusText);
  }
}

function updateStatus(isAvailable, statusBadge, statusIcon, statusText) {
  if (isAvailable) {
    statusBadge.classList.remove("unavailable");
    statusIcon.src = "icons/available.jpg";
    statusIcon.alt = "Available";
    statusText.textContent = "Chrome AI Available";
  } else {
    statusBadge.classList.add("unavailable");
    statusIcon.src = "icons/unavailable.jpg";
    statusIcon.alt = "Unavailable";
    statusText.textContent = "Chrome AI Unavailable";
  }
}