chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["sites", "settings"], (result) => {
    const nextState = {
      sites: result.sites ?? {},
      settings: {
        collapsedSites: result.settings?.collapsedSites ?? {},
        barPosition: result.settings?.barPosition ?? "bottom",
        openMode: result.settings?.openMode ?? "same_tab"
      }
    };

    chrome.storage.local.set(nextState);
  });
});
