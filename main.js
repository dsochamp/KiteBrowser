const fs = require("node:fs");
const path = require("node:path");


const {
    app,
    BrowserWindow,
    WebContentsView,
    globalShortcut,
    ipcMain
} = require("electron");

let dataPath = path.join(__dirname, "data.json")


function addData([url, visitedAt], type) {
    if (type === "history") {
        const data = readData();
        data.history.unshift({
            url: url,
            visitedAt: visitedAt
        });
        fs.writeFileSync(
            dataPath,
            JSON.stringify(data, null, 2),
            "utf8"
        );
    }

    if (type === "bookmarks") {
        const data = readData();
        data.bookmarks.unshift({
            url: url
        });

        fs.writeFileSync(
            dataPath,
            JSON.stringify(data, null, 2),
            "utf8"
        );
    }
};



let webViews = [];

let activeTabIndex = 0;

let currentBounds = { x: 0, y: 0, width: 800, height: 600 };

function handleNewTab(view, win) {
    view.webContents.setWindowOpenHandler(({ url }) => {
        win.webContents.send("new-tab", url);

        return { action: "deny" };
    });
}


function createWindow() {
    let win = BrowserWindow.getFocusedWindow() || new BrowserWindow({
        width: 1200,
        height: 800,

        titleBarStyle: "hidden",

        trafficLightPosition: { x: 20, y: 25 },
        webPreferences: {
            preload: __dirname + "/preload.js"
        }
    });

    win.loadFile(path.join(__dirname, "index.html"));

    win.on("enter-full-screen", () => {
        win.webContents.send("movetrafficlights", true)
    });

    win.on("leave-full-screen", () => {
        win.webContents.send("movetrafficlights", false)
    });

    const intitialView = new WebContentsView({
        webPreferences: {
            preload: path.join(__dirname, "preload.js")
        }
    });

    handleNewTab(intitialView, win);

    webViews.push(intitialView);

    win.contentView.addChildView(intitialView);

    intitialView.webContents.loadFile(
    path.join(__dirname, "landingpage.html")
);

    intitialView.webContents.on("did-finish-load", () => {
        win.webContents.send("urlchanged", intitialView.webContents.getURL());
        win.webContents.send("get-title", intitialView.webContents.getTitle());
    });


    intitialView.webContents.on("page-title-updated", (event, title) => {
        win.webContents.send("tab-title-updated", {
            number: 0,
            title: title
        });
    });


}

let historyView = null;

function addHistory() {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return;
    historyView = new WebContentsView({
        webPreferences: {
            preload: path.join(__dirname, "history-preload.js")
        }
    });

    handleNewTab(historyView, win);

    historyView.setBounds({ 
        x: Math.round(currentBounds.x),
        y: Math.round(currentBounds.y),
        width: Math.round(currentBounds.width),
        height: Math.round(currentBounds.height)
    });

    webViews.push(historyView);

    win.contentView.addChildView(historyView);

    activeTabIndex = webViews.length - 1;

    historyView.webContents.loadFile(path.join(__dirname, 'history.html'));
    console.log(path.join(__dirname, 'history.html'));
};

function removeHistory() {

    const index = webViews.indexOf(historyView);

    const win = BrowserWindow.getFocusedWindow();

    if (!win || !historyView) return;

    const closeView = historyView;

    win.contentView.removeChildView(closeView);

    if (!historyView.webContents.isDestroyed()) {
        historyView.webContents.destroy();
    }

    if (index !== -1) {
        webViews.splice(index, 1);
    }
    
    historyView = null;

    if (webViews.length === 0) {
        activeTabIndex = -1;
    } else {
        activeTabIndex = Math.min(
            activeTabIndex,
            webViews.length - 1
        );
    }

    if (webViews.length === 0) {
        activeTabIndex = -1;
        return;
    }
}

function readData() {
    const win = BrowserWindow.getFocusedWindow();
    try {
        const rawData = fs.readFileSync(dataPath, "utf8");
        const data = JSON.parse(rawData);

        return data;
        

        
    } catch (error) {
        const initialData = { history: [], bookmarks: [] };
        fs.writeFileSync(dataPath, JSON.stringify(initialData, null, 2), "utf8");

        return initialData

    }
}



ipcMain.on("set-page-bounds", (event, bounds) => {

    currentBounds = bounds;
    if (webViews.length === 0) return;

    webViews.forEach((view) => {
        if (view) {
            view.setBounds({
                x: Math.round(bounds.x),
                y: Math.round(bounds.y),
                width: Math.round(bounds.width),
                height: Math.round(bounds.height)
            });
        }
    });
});

ipcMain.on("reload-page", () => {
    const activeView = webViews[activeTabIndex];
    if (activeView && activeView.webContents) {
        activeView.webContents.reload();
    }
});

ipcMain.on("search-domain", (event, data) => {
    
    const targetIndex = data.number ?? activeTabIndex;
    const targetView = webViews[targetIndex];

    if (targetView && targetView.webContents) {
        if (data.type === "url") {
            targetView.webContents.loadURL(data.domain);
        } else if (data.type === "file") {
            targetView.webContents.loadFile(data.domain);
        }
        
    }
    
    const now = new Date();
    const time = now.toLocaleTimeString(); 

    if (data.domain !== path.join(__dirname,'landingpage.html')) {
        addData([data.domain, time], 'history');
    };
});

ipcMain.on("bookmark-tab", (event, data) => {
    const now = new Date();
    const time = now.toLocaleTimeString(); 

    addData([data.domain, time], 'bookmarks');
});

ipcMain.on("request-history", (event) => {
    event.reply("send-history", readData());
});

ipcMain.on("forward-domain", (event, data) => {
    const activeView = webViews[activeTabIndex];
    if(activeView && activeView.webContents) {
        activeView.webContents.loadURL(data.domain);
    }

    const now = new Date();
    const time = now.toLocaleTimeString(); 

    addData([data.domain, time], 'history');
});

ipcMain.on("switch-tab", (event, data) => {
    const win = BrowserWindow.getFocusedWindow();
    activeTabIndex = data.number;
    const activeView = webViews[activeTabIndex];

    if (activeView) {
        win.contentView.removeChildView(activeView);
        win.contentView.addChildView(activeView);
        win.webContents.send("urlchanged", activeView.webContents.getURL());
        win.webContents.send("get-title", activeView.webContents.getTitle());
    }


    const now = new Date();
    const time = now.toLocaleTimeString(); 
});

ipcMain.on("open-history", () => {
    if (!historyView) {
            addHistory();
        } else {
            removeHistory();
        }
});


function closetab(number) {
    const win = BrowserWindow.getFocusedWindow();
    const index = number;

    if (!win || !webViews[index]) return;

    const closeView = webViews[index];

    win.contentView.removeChildView(closeView);

    closeView.webContents.destroy();

    webViews.splice(index, 1);

    if (webViews.length === 0) {
        activeTabIndex = -1;
    } else {
        activeTabIndex = Math.min(
            activeTabIndex,
            webViews.length - 1
        );
    }

    if (activeTabIndex === index) {
        activeTabIndex = Math.min(index, webViews.length - 1);
    } else if (activeTabIndex > index) {
        activeTabIndex --;
    }
};

ipcMain.on("close-tab", (event, data) => {
    closetab(data.number);
});

function addtab(boolean, domain) {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return;

    if (boolean) {
        const newView = new WebContentsView();

        handleNewTab(newView, win);

        newView.setBounds({ 
            x: Math.round(currentBounds.x),
            y: Math.round(currentBounds.y),
            width: Math.round(currentBounds.width),
            height: Math.round(currentBounds.height)
        });

        webViews.push(newView);

        console.log("Total tabs:", webViews.length);

        win.contentView.addChildView(newView);

        activeTabIndex = webViews.length - 1;

        newView.webContents.loadURL(domain || "https://google.com");

        newView.webContents.on("did-finish-load", () => {
            win.webContents.send("urlchanged", newView.webContents.getURL());
        });
    }
}

ipcMain.on("add-tab", (event, data) => {
    addtab(data.boolean, data.domain);
});


app.whenReady().then(() => {
    dataPath = path.join(app.getPath('userData'), "data.json");
    createWindow();
    

});


const { Menu } = require('electron');
const { type } = require("node:os");

const template = [
  {
    label: 'File',
    submenu: [
      { role: 'quit' },
      { type: 'separator'}, // Keeps Cmd+Q / Alt+F4 to quit, without Cmd+W window close
      { label: 'History', accelerator: 'CmdOrCtrl+Y', click: () => {if (!historyView) {
            addHistory();
        } else {
            removeHistory();
        }}},
      {label: 'Bookmarks', accelerator: 'CmdOrCtrl+B'}
    ]
  },
  {
    label: 'Edit',
    role: 'editMenu' // Populates standard Cut, Copy, Paste, Undo, Redo, Select All, etc.
  },

  // Preset View Menu
  {
    label: 'View',
    role: 'viewMenu' // Populates Reload, Force Reload, Toggle DevTools, Zoom, Fullscreen
  },

  // Preset Window Menu
  {
    label: 'Window',
    role: 'windowMenu' // Populates Minimize, Zoom, Close, etc.
  },

  {
    label: 'Tab',
    submenu: [
        { label: 'New Tab', accelerator: 'CmdOrCtrl+T', click: () => {const win = BrowserWindow.getFocusedWindow();
        if (win) {
            win.webContents.send("new-tab", "https://google.com");
        }}},
        { label: 'Close Tab', accelerator: 'CmdOrCtrl+W', click: () => {closetab(activeTabIndex)}}
    ]
  }
];

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);
