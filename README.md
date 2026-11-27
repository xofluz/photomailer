# Photo Mailer

Send phtotos via email taken at large events.
Used by PF Foto at career fairs in combination with Google Forms and Sheets to register guests' email addresses, name, photo booth and photo number.

## Setup

First, guests at the event should register their email, name, photo booth and photo number in a Google Forms. The responses of that form can then be linked to a sheet via the "Link to Sheets" option.

It is recommended not to touch the linked sheet but rather create a new sheet and use `IMPORTRANGE` to synchronize the values from the real response sheet. An additional status column must be added here as well.

*Todo: make public templates for the form and sheet.*

In the sheet with all the imported data and the added status column, create a Google Apps Script under "Extensions" > "Apps Script". Replace the automatically generated code inside `Code.gs` with the code in `example/Code.js` from this repository.

The first line of the column headings must match the column names in `DEFAULT_CONFIG` (`recipientColumn`, `statusColumn`, `boothColumn` and `imageNumbersColumn`). If the sheet uses another name, the config can be partially overridden via the optional parameter `config_overrides` to `sendEmails`.

## Usage

Upon saving the script and reloading the sheet, an "Email" menu should appear with a "Send Photos" function inside.

Clicking "Send Photos" opens a pop-up which lets you type in the subject of a Gmail draft which will be used as the email template.

The email draft can contain placeholder fields inside `{{}}`, e.g. `{{Full Name}}` which will be replaced with the value in the corresponding column.

## Develop Locally

Install `clasp` to be able to pull/push the code between a local repository and the Apps Script.
```console
npm install -g @google/clasp
```

Log in to clasp, so it can access the Apps:
```console
clasp login
```

If you have multiple Google accounts and it opens the login page with the wrong account, use:
```console
clasp login --no-localhost
```
which prints the URL and lets you type it into the browser and log into the correct account. After logging in, it shows an authorization code that should be pasted back into the terminal to complete login.

Install the Google Apps Script types locally:
```console
npm install --save-dev @types/google-apps-script
```
