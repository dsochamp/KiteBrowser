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

    searchDomain: (domain, number, type) => {
        ipcRenderer.send("search-domain", domain, number, type);
    },

    backPage: (domain) => {
        ipcRenderer.send("forward-domain", domain)
    },

    bookmarkTab: (domain) => {
        ipcRenderer.send("bookmark-tab", domain)
    },

    switchTab: (number) => {
        ipcRenderer.send("switch-tab", number)
    },

    trafficlightsChanged: (callback) => {
        ipcRenderer.on("movetrafficlights", (_event, isFullScreen) => callback(isFullScreen))
    },

    URLchanged: (callback) => {
        ipcRenderer.on("urlchanged", (_event, URLchanged) => callback(URLchanged))
    },
    addTab: (boolean, number) => {
        ipcRenderer.send("add-tab", boolean, number);
    },
    getTitle: (callback) => {
        ipcRenderer.on("get-title", (_event, getTitle) => callback(getTitle))
    },
    closeTab: (number) => {
        ipcRenderer.on("close-tab", number)
    },

    openNewTab: (callback) => {
        ipcRenderer.on("new-tab", (event, url) => callback(url));
    },

    addTab: (data) => ipcRenderer.send("add-tab", data),

    darkMode: (callback) => {
        ipcRenderer.on("dark-mode", (event, mode) => callback(mode));
    }

});
