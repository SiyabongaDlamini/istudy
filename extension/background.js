/**
 * iStudy cross-browser background script.
 * - Chromium (Chrome, Edge, Brave, Arc, Opera, Vivaldi): native Side Panel that pushes the page & is resizable.
 * - Firefox: native Sidebar Action that pushes the page & is resizable.
 * - Fallback (Safari / other browsers): opens a docked companion window.
 */

const api = typeof browser !== "undefined" ? browser : chrome;

function setupChromiumSidePanel() {
  if (api.sidePanel && typeof api.sidePanel.setPanelBehavior === "function") {
    api.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {
        // Older Chromium fallback handled by action.onClicked below
      });
  }
}

setupChromiumSidePanel();

if (api.runtime && api.runtime.onInstalled) {
  api.runtime.onInstalled.addListener(() => {
    setupChromiumSidePanel();
  });
}

if (api.runtime && api.runtime.onStartup) {
  api.runtime.onStartup.addListener(() => {
    setupChromiumSidePanel();
  });
}

if (api.action && api.action.onClicked) {
  api.action.onClicked.addListener(async (tab) => {
    // Firefox native sidebar
    if (api.sidebarAction && typeof api.sidebarAction.toggle === "function") {
      try {
        await api.sidebarAction.toggle();
        return;
      } catch {
        // Fall through
      }
    }

    // Chromium fallback if setPanelBehavior was unavailable
    if (api.sidePanel && typeof api.sidePanel.open === "function" && tab && tab.windowId != null) {
      try {
        await api.sidePanel.open({ windowId: tab.windowId });
        return;
      } catch {
        // Fall through
      }
    }

    // Universal fallback (e.g., Safari or browsers without sidePanel/sidebarAction)
    const panelUrl = api.runtime.getURL("sidepanel.html");
    if (api.windows && typeof api.windows.create === "function") {
      try {
        await api.windows.create({
          url: panelUrl,
          type: "popup",
          width: 420,
          height: 780,
        });
        return;
      } catch {
        // Fall through
      }
    }
    if (api.tabs && typeof api.tabs.create === "function") {
      api.tabs.create({ url: panelUrl });
    }
  });
}
