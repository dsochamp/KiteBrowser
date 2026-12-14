# KiteBrowser

![App Picture](https://user-cdn.hackclub-assets.com/01a2030c-cd17-7f87-8c2a-a138907da99a/Screenshot%202026-11-22%20at%203.38.06%E2%80%AFpm.png)

## Summary

KiteBrowser is a browser built using ```electronjs``` as a compiler. The app works by being run on HTML, CSS and JS compiled into a macOS app (for now) using ```electronjs```. Using the webviewer and Chromium content that electronjs uses you can create more webviews, creating the ability to request HTML content from webpages and put it inside multiple webViews (or tabs) to create a fully functional browser capable of regulars links, localhosts and even opening local files.

## Installation

You can install the app using the ```.dmg``` uploaded or unpackage the ```.zip``` to directly open the ```.app``` file. Please note that for both the ```.dmg``` and the ```.zip``` file you have to run ```xattr -cr "PATH_TO_FILE"``` so Apple doesn't flag the app as malware due to it being installed from the internet. You also have the option of downloading the project folder and running ```npm install``` to install the electronjs dependencies followed by ```npm start``` to start the application. 

## How I Built It

KiteBrowser was coded using HTML, CSS and JS and compiled using ```electronjs``` into a macOS app (available in the Github Release alongside a ```.dmg```). The main js file (aptly named ```main.js```) communicates with ```script.js``` which is the file connected to the main ```index.html``` through a middle-man js file called ```preload.js``` which uses ```ipc``` to communicate between them. This processs is used to enable features like backwards and forwards as well as tabs being updated. JSON is also used to store history and bookmarks.

The app icon was made using the XCode icon composer tool to turn the .png into a .icon file and a series of terminal commands was used to turn the .png into an icons. A more refined liquid glass version will be published soon.

## Features

- View webpages on the internet
- View localhosts through http
- Open files including images, pdfs etc. by typing ```file://[PATH_TO_FILE]```
- View local History by typing ```Cmd+Y```

## Future Plans

KiteBrowser is aimed at being a kids browser, with a dedicated ad blocker to prevent malicious scammers and shady websites asking you for data in place of rewards (most commonly Robux or in-game currency for kids). I also plan to integrate weekly parent reports and time-limits for sites like TikTok and ChatGPT through a dedicated email that Kite uses to deliver these reports. History is stored locally so it may begin to take up lots of space so a more space-efficient technique like compression might be added as well.
