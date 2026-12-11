let historybtn = document.getElementById("historybutton");

historybtn.onclick = () => {
    console.log("clicked")
    window.electronAPI.opencloseHistory();
}
