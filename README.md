# Photo Mailer

Send photos taken at large events by email.
Used by PF Foto at career fairs in combination with Google Forms and Sheets to register guests' email addresses, name, photo booth and photo number.

## Setup

First, guests at the event should register their email, name, photo booth and photo number in a Google Form. The responses of that form can then be linked to a sheet via the "Link to Sheets" option.

It is recommended not to touch the linked sheet but rather create a new sheet and use `IMPORTRANGE` to synchronize the values from the real response sheet. An additional status column must be added outside the `IMPORTRANGE` or `ARRAYFORMULA` area.

*TODO: make public templates for the form and sheet.*

In the sheet with all the imported data and the added status column, create a Google Apps Script under "Extensions" > "Apps Script". Replace the automatically generated code inside `Code.gs` with the code in `example/Code.js` from this repository. Import this library via its Script ID as `PhotoMailer` and pick a version number, not `HEAD`. The Script ID is found under the library project's Project Settings. To create your own copy of the library, see *Push to your own script* below.

The column headings in the first row must match the column names in `DEFAULT_CONFIG` (`recipientColumn`, `statusColumn`, `boothColumn` and `imageNumbersColumn`). If the sheet uses another name, the config can be partially overridden via the optional parameter `config_overrides` to `sendEmails`, e.g.:
```javascript
PhotoMailer.sendEmails({ statusColumn: "Sent" })
```
See `src/Config.js` for all the fields. The field `senderName` defaults to "PF Foto" which should be changed if used in a different organization.

The folders `A` and `B` containing the photos should sit next to the sheet. The sheet must have exactly one parent folder. The script will find them via the sheet's parent folder. Photo files should be named `IMG_####.jpg`.

The values in the Photo Booth column must match a folder name exactly (`A` or `B`). The values in the Photo Number column must be a comma-separated list of numbers of up to four digits each. Folder names are configurable through `imageFolderNames`. The photo filename format is configurable through `numberLength`, `filePrefix` and `fileSuffix`.

## Usage

Upon saving the script and reloading the sheet, an "Email" menu should appear with a "Send Photos" function inside.

Clicking "Send Photos" opens a pop-up which lets you type in the subject of a Gmail draft which will be used as the email template. The Gmail draft must exist in your account. The first run will ask for authorization.

The email draft can contain placeholder fields inside `{{}}`, e.g. `{{Full Name}}` which will be replaced with the value in the corresponding column.

The script runs on the active tab, so be sure to have the correct tab open.

For each registration row, the script will fill out the status column. If the email was sent successfully, the current date is written. If an error occurred, it is written instead and the email is not sent. The script skips rows with a non-empty status cell, so once the errors are resolved, clear the cells with errors from the status column and re-run the script.

**Tip:** For a first real run, test with one row addressed to yourself, because sent emails can't be unsent.

## Develop Locally

Install clasp to be able to pull/push the code between a local repository and the Apps Script.
```console
npm install -g @google/clasp
```

Install the dependencies (the Google Apps Script types):
```console
npm install
```

Enable the Apps Script API at [script.google.com/home/usersettings](https://script.google.com/home/usersettings).

Log in to clasp, so it can access the Apps Script:
```console
clasp login
```

If you have multiple Google accounts and it opens the login page with the wrong account, use:
```console
clasp login --no-localhost
```
which prints the URL and lets you type it into the browser and log into the correct account. After logging in, it shows an authorization code that should be pasted back into the terminal to complete login.

### Push to your own script

1. Create an empty script at [script.google.com](https://script.google.com) and copy its Script ID from "Project Settings".

2. Create a `.clasp.json` file in the root of the repository
    ```console
    cp .clasp.json.example .clasp.json
    ```
    and add your Script ID to it.

3. Push the code and create a version:
    ```console
    clasp push
    clasp version "1.0"
    ```
    The first push may ask to overwrite the remote `appsscript.json`, which is fine. Afterwards, open the script in the browser and check that only the files from `src/` and `appsscript.json` are there. `appsscript.json` is hidden by default in Apps Script. If the default `Code.gs` is still present, delete it.

### Working on the code

- `clasp push` uploads your local changes to the script, and `clasp pull` fetches changes made in the web editor.
- `clasp version "<message>"` makes a new version. Change the version number of the library in the sheets that should use it.
- `npx tsc -p jsconfig.json --noEmit` type checks the code.
- `test_images/generate_test_images.sh` generates mock photos for testing (requires ImageMagick).

## License

Licensed under the [Apache 2.0 License](https://www.apache.org/licenses/LICENSE-2.0) (see LICENSE and NOTICE). Based on Martin Hawksey's mail merge example, also Apache 2.0.
