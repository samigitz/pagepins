(function initializePagePins() {
  if (!location.hostname || !/^https?:$/.test(location.protocol)) {
    return;
  }

  const rootId = "page-pins-root";
  let currentUrl = location.href;
  let dragState = null;
  let activeBar = null;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function applyBarPosition(bar, position) {
    if (!position) {
      bar.style.left = "";
      bar.style.top = "";
      bar.style.bottom = "";
      bar.style.transform = "";
      return;
    }

    const maxX = Math.max(0, window.innerWidth - bar.offsetWidth - 8);
    const maxY = Math.max(0, window.innerHeight - bar.offsetHeight - 8);
    const x = clamp(position.x, 8, maxX);
    const y = clamp(position.y, 8, maxY);

    bar.style.left = `${x}px`;
    bar.style.top = `${y}px`;
    bar.style.bottom = "auto";
    bar.style.transform = "none";
  }

  async function persistBarPosition(bar) {
    const rect = bar.getBoundingClientRect();
    await PagePinsStorage.setSitePosition(location.hostname, {
      x: rect.left,
      y: rect.top
    });
  }

  function handlePointerMove(event) {
    if (!dragState || !activeBar) {
      return;
    }

    const nextX = event.clientX - dragState.offsetX;
    const nextY = event.clientY - dragState.offsetY;

    applyBarPosition(activeBar, {
      x: nextX,
      y: nextY
    });
  }

  async function handlePointerUp() {
    if (!dragState || !activeBar) {
      return;
    }

    activeBar.classList.remove("page-pins-bar--dragging");
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    await persistBarPosition(activeBar);
    dragState = null;
  }

  function cancelDrag() {
    if (!dragState || !activeBar) {
      return;
    }

    activeBar.classList.remove("page-pins-bar--dragging");
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", cancelDrag);
    dragState = null;
  }

  function attachDragHandlers(bar, dragHandle) {
    dragHandle.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }

      const rect = bar.getBoundingClientRect();
      dragState = {
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top
      };

      activeBar = bar;
      bar.classList.add("page-pins-bar--dragging");
      bar.style.left = `${rect.left}px`;
      bar.style.top = `${rect.top}px`;
      bar.style.bottom = "auto";
      bar.style.transform = "none";

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
      window.addEventListener("pointercancel", cancelDrag);
      dragHandle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
  }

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

  function removeRoot() {
    const root = document.getElementById(rootId);

    if (root) {
      root.remove();
    }

    activeBar = null;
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

  function createActionIcon(type) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.classList.add("page-pins-action-icon");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");

    if (type === "save") {
      path.setAttribute(
        "d",
        "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6m3-10H5V5h10z"
      );
    } else if (type === "eye-open") {
      path.setAttribute(
        "d",
        "M12 5c-5.5 0-9.5 4.5-10.8 6.2a1.3 1.3 0 0 0 0 1.6C2.5 14.5 6.5 19 12 19s9.5-4.5 10.8-6.2a1.3 1.3 0 0 0 0-1.6C21.5 9.5 17.5 5 12 5m0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8m0-2.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3"
      );
    } else {
      path.setAttribute(
        "d",
        "M2.7 1.3 1.3 2.7l3 3C2.8 7 1.7 8.5 1.2 9.2a1.3 1.3 0 0 0 0 1.6C2.5 12.5 6.5 17 12 17c1.8 0 3.5-.5 5-1.2l4.3 4.3 1.4-1.4Zm8.1 8.1 2.8 2.8a1.9 1.9 0 0 1-2.8-2.8M12 7a4 4 0 0 1 4 4c0 .7-.2 1.4-.5 2l-1.6-1.6a1.9 1.9 0 0 0-2.3-2.3L9.9 7.5A4 4 0 0 1 12 7m0-4c5.5 0 9.5 4.5 10.8 6.2a1.3 1.3 0 0 1 0 1.6c-.4.6-1.4 1.9-2.9 3.1l-1.5-1.5c.9-.7 1.6-1.5 2-2-.9-1.1-3.9-4.4-8.4-4.4-.8 0-1.6.1-2.4.3L7.2 4.8A11.7 11.7 0 0 1 12 3"
      );
    }

    icon.appendChild(path);
    return icon;
  }

  async function render() {
    if (await PagePinsStorage.isSiteDisabled(location.hostname)) {
      removeRoot();
      return;
    }

    const root = createRoot();
    const shortcuts = await PagePinsStorage.getShortcuts(location.hostname);
    const collapsed = await PagePinsStorage.isSiteCollapsed(location.hostname);
    const savedPosition = await PagePinsStorage.getSitePosition(location.hostname);

    root.textContent = "";

    const bar = document.createElement("div");
    bar.className = "page-pins-bar";
    bar.dataset.collapsed = String(collapsed);
    activeBar = bar;

    const brand = document.createElement("div");
    brand.className = "page-pins-brand";
    brand.textContent = "PagePins";
    brand.title = "Drag to move";
    bar.appendChild(brand);
    attachDragHandlers(bar, brand);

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
      saveButton.setAttribute("aria-label", "Save current page");
      saveButton.title = "Save current page";
      saveButton.appendChild(createActionIcon("save"));
      saveButton.addEventListener("click", promptAndSaveCurrentPage);
      bar.appendChild(saveButton);
    }

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "page-pins-button page-pins-action";
    toggleButton.setAttribute("aria-label", collapsed ? "Show shortcuts" : "Hide shortcuts");
    toggleButton.title = collapsed ? "Show shortcuts" : "Hide shortcuts";
    toggleButton.appendChild(createActionIcon(collapsed ? "eye-open" : "eye-off"));
    toggleButton.addEventListener("click", toggleCollapsed);
    bar.appendChild(toggleButton);

    root.appendChild(bar);
    applyBarPosition(bar, savedPosition);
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

  window.addEventListener("resize", () => {
    if (!activeBar) {
      return;
    }

    const rect = activeBar.getBoundingClientRect();
    applyBarPosition(activeBar, {
      x: rect.left,
      y: rect.top
    });
  });

  render();
  watchUrlChanges();
})();
