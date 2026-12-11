let landingpage = 'https://google.com';
let searchBoxContent = document.getElementById('search');
const tabs = [{ title: 'Home' , domain: landingpage, history: [landingpage], historyIndex: 0}];
let activeTabIndex = 0;

function renderTabs() {
  const tabBar = document.getElementById('tabBar');

  if (!tabBar) return;

  tabBar.innerHTML = '';

  tabs.forEach((tab, index) => {
    const tabEl = document.createElement('div');
    tabEl.className = `tab ${index === activeTabIndex ? 'active' : ''}`;
    tabEl.setAttribute('role', 'tab');
    tabEl.setAttribute('aria-selected', index === activeTabIndex ? 'true' : 'false');

    const icon = document.createElement('span');
    icon.className = 'tab-icon';
    icon.innerHTML = '<img src="Images/kitelogo.png" alt="Tab icon">';

    const label = document.createElement('span');
    label.className = 'tab-label';
    label.textContent = tab.title;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'tab-close';
    close.setAttribute('aria-label', `Close ${tab.title}`);
    close.innerHTML = '<img src="Images/remove.png" alt="Close tab">';

    close.addEventListener('click', (event) => {
      event.stopPropagation();
      tabs.splice(index, 1);

      if (tabs.length === 0) {
        tabs.push({ title: 'Tab 1', domain: landingpage, history: [landingpage], historyIndex: 0});
      }

      if (index <= activeTabIndex) {
        activeTabIndex = Math.max(0, activeTabIndex - 1);
      }

      if (activeTabIndex >= tabs.length) {
        activeTabIndex = tabs.length - 1;
      }

      let tabWidth = 100 / tabs.length;

      document.documentElement.style.setProperty('--tab-width', `${tabWidth}vw`);

      window.electronAPI.switchTab({
        number: activeTabIndex + 1
      });

      const closingIndex = index;

      window.electronAPI.closeTab({
        number: closingIndex
      });

      searchBoxContent.value = tabs[activeTabIndex].domain || '';

      renderTabs();
    });

    tabEl.addEventListener('click', () => {
      activeTabIndex = index;
      const searchBox = document.getElementById('search');
      searchBox.value = tabs[activeTabIndex].domain;
      window.electronAPI.switchTab({
        number: activeTabIndex
      });
      searchBoxContent.textContent = tabs[activeTabIndex].domain || '';
      renderTabs();
    });

    tabEl.append(icon, label, close);
    tabBar.appendChild(tabEl);

  });

}

function addTab() {
  const nextNumber = tabs.length;
  tabs.push({ title: `Tab ${nextNumber}`, domain: landingpage, history: [landingpage], historyIndex: 0});
  activeTabIndex = tabs.length - 1;
  window.electronAPI.addTab({
    boolean: true,
    domain: landingpage,
    number: activeTabIndex
  });
  window.electronAPI.searchDomain({
    domain: landingpage,
    number: activeTabIndex,
    type: 'url'
  });
  window.electronAPI.switchTab({
    number : activeTabIndex
  });

  searchBoxContent.value = landingpage;
  renderTabs();
}

const page = document.getElementById("pagerender");

function updateWebViewSize() {

  if (!page) return;

  const rect = page.getBoundingClientRect();

  window.electronAPI.setPageBounds({
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const refreshButton = document.getElementById("refresh");
  if (refreshButton) {
    refreshButton.addEventListener('click', () => {
      window.electronAPI.reloadPage();
    })
  }

  if (page) {
    const observer = new ResizeObserver(updateWebViewSize);
    observer.observe(page);
    updateWebViewSize();
  }
  

  const addTabButton = document.getElementById('addTabButton');
  if (addTabButton) {
    addTabButton.addEventListener('click', addTab);
  }

  renderTabs();
});

document.addEventListener('keydown', (event) => {

  if (event.key === 'Enter' && document.activeElement === searchBoxContent) {
      let searchQuery = searchBoxContent.value.trim();

      if (!searchQuery) return;

      if (searchQuery.startsWith('file:///')) {
        searchQuery = searchQuery.replace('file://', '');
        window.electronAPI.searchDomain({
          domain: searchQuery,
          number: activeTabIndex,
          type: "file"
        });
      } else if (searchQuery.startsWith('localhost:')) {
        searchQuery = searchBoxContent.value.trim();
        searchQuery = "http://" + searchQuery;
        console.log(searchQuery)
        window.electronAPI.searchDomain({
          domain: searchQuery,
          number: activeTabIndex,
          type: "url"
        });
      } else if (searchQuery.startsWith('http://') || searchQuery.startsWith("https://")) {
       searchQuery = searchBoxContent.value.trim();
        window.electronAPI.searchDomain({
          domain: searchQuery,
          number: activeTabIndex,
          type: "url"
        });
      } else if (!searchQuery.includes(" ") && searchQuery.includes('.')) {
        searchQuery = searchBoxContent.value.trim();
        searchQuery = 'https://' + searchQuery;
        tabs[activeTabIndex].title = searchQuery.split('/')[2];

        console.log(searchQuery)
        window.electronAPI.searchDomain({
          domain: searchQuery,
          number: activeTabIndex,
          type: "url"
        });
      } else {
        searchQuery = searchBoxContent.value.trim();
        searchQuery = "https://google.com/search?q=" + encodeURIComponent(searchQuery);
        window.electronAPI.searchDomain({
          domain: searchQuery,
          number: activeTabIndex,
          type: "url"
        });
      }


      const tabIndex = activeTabIndex;
      const tab = tabs[tabIndex];

      if (!tab) return;

      tab.history = tab.history.slice(0, tab.historyIndex + 1);
      tab.history.push(searchQuery);
      tab.historyIndex = tab.history.length - 1;
      tab.domain = searchQuery;
      tab.title = 'Loading...';

      renderTabs();
    }
});

let backbtn = document.getElementById('back')
backbtn.addEventListener('click', () => {

  const tab = tabs[activeTabIndex];

  const pageBehind = tab.history[tab.historyIndex - 1];

  if (!(pageBehind === undefined)) {
    window.electronAPI.searchDomain({
      domain: pageBehind,
      number: activeTabIndex,
      type: 'url'
    });

    tab.historyIndex -= 1;
    tab.domain = pageBehind;
    searchBoxContent.value = pageBehind;
    const tabIndex = activeTabIndex
    tab.title = 'Loading...';
    renderTabs();
  }
});

let bookmarkbtn = document.getElementById('bookmark')
bookmarkbtn.addEventListener('click', () => {
  const tab = tabs[activeTabIndex]

  window.electronAPI.bookmarkTab({
    domain: tab.domain
  });
})

let forwardbtn = document.getElementById('forward')
forwardbtn.addEventListener('click', () => {

  const tab = tabs[activeTabIndex];

  const pageFront = tab.history[tab.historyIndex + 1];

  if (!(pageFront === undefined)) {
    window.electronAPI.searchDomain({
      domain: pageFront,
      number: activeTabIndex,
      type: 'url'
    });
    
    tab.historyIndex += 1;
    tab.domain = pageFront;
    searchBoxContent.value = pageFront;
    const tabIndex = activeTabIndex
    tab.title = 'Loading...';
    renderTabs();
  }
});

window.electronAPI.trafficlightsChanged((isFullscreen) => {
  const tabRow = document.querySelector(".tab-row")

  tabRow.classList.toggle("fullscreen", isFullscreen)

})

window.electronAPI.URLchanged((URLchanged) => {
  const tab = tabs[activeTabIndex];

  if (!tab || !URLchanged) return;

  tab.domain = URLchanged;
  searchBoxContent.value = URLchanged;
  renderTabs();
});


window.electronAPI.openNewTab((url) => {
    const nextNumber = tabs.length + 1;

    tabs.push({
        title: 'loading title...',
        domain: url,
        history: [url],
        historyIndex: 0
    });

    const newTabIndex = tabs.length - 1;

    activeTabIndex = newTabIndex;

    window.electronAPI.addTab({
        boolean: true,
        domain: url
    });

    searchBoxContent.value = url;

    renderTabs();
});

function refreshTabTitle(tabIndex) {
  window.electronAPI.getTitle((pageTitle) => {
    const tab = tabs[tabIndex];

    if (!tab || !pageTitle) return;

    tab.title = pageTitle;
    renderTabs();
  })
}

window.electronAPI.onTabTitleUpdated((data) => {
  const tab = tabs[data.number];

  if (!tab) return;

  tab.title = data.title || 'New Tab';

  renderTabs();
})