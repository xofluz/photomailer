function onOpen() {
    const ui = SpreadsheetApp.getUi()
    ui.createMenu("Email")
        .addItem("Send Pictures", "sendPictures")
        .addToUi()
}

function sendPictures() {
    sendEmails()
}
