function onOpen() {
    const ui = SpreadsheetApp.getUi()
    ui.createMenu("Email")
        .addItem("Send Photos", "sendPhotos")
        .addToUi()
}

function sendPhotos() {
    sendEmails()

    // When calling into the library, prefix with the library name as below.
    // PhotoMailer.sendEmails()
}
