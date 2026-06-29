(function initializePagePins() {
  if (!location.hostname || !/^https?:$/.test(location.protocol)) {
    return;
  }

  const rootId = "page-pins-root";
  let currentUrl = location.href;

  function createRoot() {
    const existing = document.getElementById(rootId);

    if (existing) {
      return existing;
    }

    const root = document.createElement("div");
    root.id = rootId;
    document.documentElement.appendChild(root);

    return root;
  }

  async function promptAndSaveCurrentPage() {
    const title = window.prompt("Save shortcut name", document.title);

    if (!title || !title.trim()) {
      return;
    }

    const suggestedIcon = PagePinsStorage.buildShortcutIcon(title);
    const customIcon = window.prompt(
      "Shortcut icon (up to 2 characters). Leave empty to use the suggested icon.",
      suggestedIcon
    );

    const result = await PagePinsStorage.addShortcut({
      hostname: location.hostname,
      title,
      iconText: customIcon ?? "",
      url: location.href
    });

    if (!result.added && result.reason === "duplicate") {
      window.alert("This page is already saved for this website.");
    }
  }

  function openShortcut(url) {
    window.location.assign(url);
  }

  async function toggleCollapsed() {
    const collapsed = await PagePinsStorage.isSiteCollapsed(location.hostname);
    await PagePinsStorage.setSiteCollapsed(location.hostname, !collapsed);
  }

  async function render() {
    const root = createRoot();
    const shortcuts = await PagePinsStorage.getShortcuts(location.hostname);
    const collapsed = await PagePinsStorage.isSiteCollapsed(location.hostname);

    root.textContent = "";

    const bar = document.createElement("div");
    bar.className = "page-pins-bar";
    bar.dataset.collapsed = String(collapsed);

    const brand = document.createElement("div");
    brand.className = "page-pins-brand";
    brand.textContent = "PagePins";
    bar.appendChild(brand);

    if (!collapsed) {
      const shortcutsContainer = document.createElement("div");
      shortcutsContainer.className = "page-pins-shortcuts";

      if (shortcuts.length === 0) {
        const empty = document.createElement("div");
        empty.className = "page-pins-empty";
        empty.textContent = "No shortcuts yet for this site.";
        shortcutsContainer.appendChild(empty);
      }

      shortcuts.forEach((shortcut) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "page-pins-button page-pins-shortcut";
        button.textContent = shortcut.iconText;
        button.setAttribute("aria-label", shortcut.title);
        button.title = `${shortcut.title} (${shortcut.iconText})\n${shortcut.url}\nAlt/Option + click to delete`;
        button.addEventListener("click", (event) => {
          if (event.altKey) {
            const confirmed = window.confirm(`Delete "${shortcut.title}"?`);

            if (confirmed) {
              PagePinsStorage.deleteShortcut(location.hostname, shortcut.id);
            }

            return;
          }

          openShortcut(shortcut.url);
        });

        shortcutsContainer.appendChild(button);
      });

      bar.appendChild(shortcutsContainer);

      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "page-pins-button page-pins-action";
      saveButton.textContent = "+ Save";
      saveButton.addEventListener("click", promptAndSaveCurrentPage);
      bar.appendChild(saveButton);
    }

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "page-pins-button page-pins-action";
    toggleButton.textContent = collapsed ? "Open" : "Hide";
    toggleButton.addEventListener("click", toggleCollapsed);
    bar.appendChild(toggleButton);

    root.appendChild(bar);
  }

  function watchUrlChanges() {
    const observer = new MutationObserver(() => {
      if (location.href === currentUrl) {
        return;
      }

      currentUrl = location.href;
      render();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    window.addEventListener("popstate", () => {
      if (location.href !== currentUrl) {
        currentUrl = location.href;
        render();
      }
    });
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }

    if (changes.sites || changes.settings) {
      render();
    }
  });

  render();
  watchUrlChanges();
})();
