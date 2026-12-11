const { contextBridge, ipcRenderer} = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    setPageBounds: (bounds) => {
        ipcRenderer.send("set-page-bounds", bounds);
    },

    reloadPage: () => {
        ipcRenderer.send("reload-page");
    },

    opencloseHistory: () => {
        ipcRenderer.send("open-history")
    },

    onTabTitleUpdated: (callback) => {
        ipcRenderer.on('tab-title-updated', (event, data) => {
            callback(data);
        })
    },

    searchDomain: (data) => {
        ipcRenderer.send("search-domain", data);
    },

    backPage: (domain) => {
        ipcRenderer.send("forward-domain", domain)
    },

    bookmarkTab: (domain) => {
        ipcRenderer.send("bookmark-tab", domain)
    },

    switchTab: (data) => {
        ipcRenderer.send("switch-tab", data)
    },

    trafficlightsChanged: (callback) => {
        ipcRenderer.on("movetrafficlights", (_event, isFullScreen) => callback(isFullScreen))
    },

    URLchanged: (callback) => {
        ipcRenderer.on("urlchanged", (_event, URLchanged) => callback(URLchanged))
    },
    getTitle: (callback) => {
        ipcRenderer.on("get-title", (_event, getTitle) => callback(getTitle))
    },
    closeTab: (data) => {
        ipcRenderer.on("close-tab", data)
    },

    openNewTab: (callback) => {
        ipcRenderer.on("new-tab", (event, url) => callback(url));
    },

    addTab: (data) => ipcRenderer.send("add-tab", data),

    darkMode: (callback) => {
        ipcRenderer.on("dark-mode", (event, mode) => callback(mode));
    }

});
