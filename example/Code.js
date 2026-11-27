// The following code belongs in a container-bound script which
// imports Photo Mailer as a library with the name PhotoMailer.

function onOpen() {
    const ui = SpreadsheetApp.getUi()
    ui.createMenu("Email")
        .addItem("Send Photos", "sendPhotos")
        .addToUi()
}

function sendPhotos() {
    PhotoMailer.sendEmails()
}
