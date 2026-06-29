const PagePinsStorage = (() => {
  const STORAGE_KEY_SITES = "sites";
  const STORAGE_KEY_SETTINGS = "settings";

  function getHostnameFromUrl(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return "";
    }
  }

  function readState() {
    return chrome.storage.local.get([STORAGE_KEY_SITES, STORAGE_KEY_SETTINGS]).then((result) => ({
      sites: result[STORAGE_KEY_SITES] ?? {},
      settings: {
        collapsedSites: result[STORAGE_KEY_SETTINGS]?.collapsedSites ?? {},
        disabledSites: result[STORAGE_KEY_SETTINGS]?.disabledSites ?? {},
        sitePositions: result[STORAGE_KEY_SETTINGS]?.sitePositions ?? {},
        barPosition: result[STORAGE_KEY_SETTINGS]?.barPosition ?? "bottom",
        openMode: result[STORAGE_KEY_SETTINGS]?.openMode ?? "same_tab"
      }
    }));
  }

  function buildShortcutIcon(title) {
    const normalizedTitle = String(title ?? "").trim();

    if (!normalizedTitle) {
      return "PP";
    }

    const words = normalizedTitle
      .split(/\s+/)
      .map((word) => word.replace(/[^a-z0-9]/gi, ""))
      .filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    const compact = normalizedTitle.replace(/[^a-z0-9]/gi, "").toUpperCase();

    if (compact.length >= 2) {
      return compact.slice(0, 2);
    }

    if (compact.length === 1) {
      return `${compact}•`;
    }

    return "PP";
  }

  function normalizeShortcut(shortcut) {
    const title = String(shortcut.title ?? "").trim();
    const customIcon = String(shortcut.iconText ?? "").trim();
    const iconMode = shortcut.iconMode === "manual" ? "manual" : "auto";

    return {
      ...shortcut,
      title,
      iconMode,
      iconText: (iconMode === "manual" && customIcon ? customIcon : buildShortcutIcon(title))
        .slice(0, 2)
        .toUpperCase()
    };
  }

  function writeState(state) {
    return chrome.storage.local.set({
      [STORAGE_KEY_SITES]: state.sites,
      [STORAGE_KEY_SETTINGS]: state.settings
    });
  }

  async function getShortcuts(hostname) {
    const state = await readState();
    return (state.sites[hostname] ?? []).map(normalizeShortcut);
  }

  async function addShortcut({ hostname, title, url, iconText = "" }) {
    const state = await readState();
    const current = state.sites[hostname] ?? [];
    const alreadyExists = current.some((shortcut) => shortcut.url === url);

    if (alreadyExists) {
      return { added: false, reason: "duplicate" };
    }

    const shortcut = normalizeShortcut({
      id: `sc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim(),
      iconText,
      iconMode: String(iconText ?? "").trim() ? "manual" : "auto",
      url,
      createdAt: Date.now()
    });

    state.sites[hostname] = [...current, shortcut];
    await writeState(state);

    return { added: true, shortcut };
  }

  async function updateShortcut(hostname, shortcutId, updates) {
    const state = await readState();
    const current = state.sites[hostname] ?? [];

    state.sites[hostname] = current.map((shortcut) => {
      if (shortcut.id !== shortcutId) {
        return shortcut;
      }

      return normalizeShortcut({
        ...shortcut,
        ...updates
      });
    });

    await writeState(state);
  }

  async function deleteShortcut(hostname, shortcutId) {
    const state = await readState();
    const current = state.sites[hostname] ?? [];

    state.sites[hostname] = current.filter((shortcut) => shortcut.id !== shortcutId);
    await writeState(state);
  }

  async function moveShortcut(hostname, shortcutId, direction) {
    const state = await readState();
    const current = [...(state.sites[hostname] ?? [])];
    const index = current.findIndex((shortcut) => shortcut.id === shortcutId);

    if (index === -1) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= current.length) {
      return;
    }

    const [item] = current.splice(index, 1);
    current.splice(targetIndex, 0, item);
    state.sites[hostname] = current;

    await writeState(state);
  }

  async function setSiteCollapsed(hostname, collapsed) {
    const state = await readState();
    state.settings.collapsedSites[hostname] = collapsed;
    await writeState(state);
  }

  async function isSiteCollapsed(hostname) {
    const state = await readState();
    return Boolean(state.settings.collapsedSites[hostname]);
  }

  async function getSitePosition(hostname) {
    const state = await readState();
    return state.settings.sitePositions[hostname] ?? null;
  }

  async function setSitePosition(hostname, position) {
    const state = await readState();
    state.settings.sitePositions[hostname] = {
      x: Math.max(0, Number(position?.x) || 0),
      y: Math.max(0, Number(position?.y) || 0)
    };
    await writeState(state);
  }

  async function isSiteDisabled(hostname) {
    const state = await readState();
    return Boolean(state.settings.disabledSites[hostname]);
  }

  async function setSiteDisabled(hostname, disabled) {
    const state = await readState();
    state.settings.disabledSites[hostname] = Boolean(disabled);
    await writeState(state);
  }

  return {
    addShortcut,
    buildShortcutIcon,
    deleteShortcut,
    getHostnameFromUrl,
    getSitePosition,
    getShortcuts,
    isSiteDisabled,
    isSiteCollapsed,
    moveShortcut,
    readState,
    setSiteCollapsed,
    setSiteDisabled,
    setSitePosition,
    updateShortcut
  };
})();
