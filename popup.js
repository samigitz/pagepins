async function getActiveTab() {
  const tabs = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  return tabs[0] ?? null;
}

function createButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "popup__icon-button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

async function renderPopup() {
  const tab = await getActiveTab();
  const siteElement = document.getElementById("current-site");
  const listElement = document.getElementById("shortcut-list");
  const saveButton = document.getElementById("save-current-page");
  const toggleDisabledButton = document.getElementById("toggle-site-disabled");

  if (!tab?.url) {
    siteElement.textContent = "This tab does not support shortcuts.";
    listElement.innerHTML = '<div class="popup__empty">Open a website tab to use PagePins.</div>';
    saveButton.disabled = true;
    toggleDisabledButton.disabled = true;
    toggleDisabledButton.textContent = "Temporary disable unavailable";
    return;
  }

  const hostname = PagePinsStorage.getHostnameFromUrl(tab.url);

  if (!hostname) {
    siteElement.textContent = "This page cannot be managed here.";
    listElement.innerHTML = '<div class="popup__empty">Use PagePins on a regular website page.</div>';
    saveButton.disabled = true;
    toggleDisabledButton.disabled = true;
    toggleDisabledButton.textContent = "Temporary disable unavailable";
    return;
  }

  siteElement.textContent = hostname;
  listElement.textContent = "";
  saveButton.disabled = false;
  toggleDisabledButton.disabled = false;

  const siteDisabled = await PagePinsStorage.isSiteDisabled(hostname);
  toggleDisabledButton.dataset.state = siteDisabled ? "disabled" : "enabled";
  toggleDisabledButton.textContent = siteDisabled
    ? "Enable PagePins on this site"
    : "Temporarily disable on this site";
  toggleDisabledButton.onclick = async () => {
    await PagePinsStorage.setSiteDisabled(hostname, !siteDisabled);
    renderPopup();
  };

  const shortcuts = await PagePinsStorage.getShortcuts(hostname);

  saveButton.onclick = async () => {
    const title = window.prompt("Save shortcut name", tab.title ?? hostname);

    if (!title || !title.trim()) {
      return;
    }

    const suggestedIcon = PagePinsStorage.buildShortcutIcon(title);
    const iconText = window.prompt(
      "Shortcut icon (up to 2 characters). Leave empty to use the suggested icon.",
      suggestedIcon
    );

    const result = await PagePinsStorage.addShortcut({
      hostname,
      title,
      iconText: iconText ?? "",
      url: tab.url
    });

    if (!result.added && result.reason === "duplicate") {
      window.alert("This page is already saved for this website.");
    }

    renderPopup();
  };

  if (siteDisabled) {
    listElement.innerHTML =
      '<div class="popup__empty">PagePins is temporarily disabled for this site. Enable it again to show the floating bar.</div>';
    saveButton.disabled = true;
    return;
  }

  if (shortcuts.length === 0) {
    listElement.innerHTML = '<div class="popup__empty">No shortcuts saved for this site yet.</div>';
    return;
  }

  shortcuts.forEach((shortcut, index) => {
    const item = document.createElement("article");
    item.className = "popup__item";

    const content = document.createElement("div");
    content.className = "popup__item-main";

    const badge = document.createElement("div");
    badge.className = "popup__badge";
    badge.textContent = shortcut.iconText;
    badge.title = `Shortcut icon: ${shortcut.iconText}`;
    content.appendChild(badge);

    const copy = document.createElement("div");

    const title = document.createElement("p");
    title.className = "popup__item-title";
    title.textContent = shortcut.title;
    copy.appendChild(title);

    const url = document.createElement("p");
    url.className = "popup__item-url";
    url.textContent = shortcut.url;
    copy.appendChild(url);

    content.appendChild(copy);

    const actions = document.createElement("div");
    actions.className = "popup__actions";

    actions.appendChild(
      createButton("Edit", async () => {
        const nextTitle = window.prompt("Rename shortcut", shortcut.title);

        if (!nextTitle || !nextTitle.trim()) {
          return;
        }

        await PagePinsStorage.updateShortcut(hostname, shortcut.id, {
          title: nextTitle.trim()
        });

        renderPopup();
      })
    );

    actions.appendChild(
      createButton("Icon", async () => {
        const nextIcon = window.prompt(
          "Set shortcut icon (up to 2 characters). Leave empty to use the automatic icon.",
          shortcut.iconText
        );

        if (nextIcon === null) {
          return;
        }

        await PagePinsStorage.updateShortcut(hostname, shortcut.id, {
          iconMode: nextIcon.trim() ? "manual" : "auto",
          iconText: nextIcon.trim()
        });

        renderPopup();
      })
    );

    actions.appendChild(
      createButton("Up", async () => {
        await PagePinsStorage.moveShortcut(hostname, shortcut.id, "up");
        renderPopup();
      })
    );

    actions.appendChild(
      createButton("Down", async () => {
        await PagePinsStorage.moveShortcut(hostname, shortcut.id, "down");
        renderPopup();
      })
    );

    actions.appendChild(
      createButton("Delete", async () => {
        const confirmed = window.confirm(`Delete "${shortcut.title}"?`);

        if (!confirmed) {
          return;
        }

        await PagePinsStorage.deleteShortcut(hostname, shortcut.id);
        renderPopup();
      })
    );

    if (index === 0) {
      actions.firstChild?.focus?.();
    }

    item.appendChild(content);
    item.appendChild(actions);
    listElement.appendChild(item);
  });
}

document.addEventListener("DOMContentLoaded", renderPopup);
