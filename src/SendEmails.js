// Copyright Martin Hawksey 2020
//
// Licensed under the Apache License, Version 2.0 (the "License"); you may not
// use this file except in compliance with the License.  You may obtain a copy
// of the License at
//
//     https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
// WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.  See the
// License for the specific language governing permissions and limitations under
// the License.

// Modified by Sofus Dawids, 2026: added sending photos from Drive as
// attachments, a config object, folder lookup, stricter error handling
// and JSDoc types.

/**
 * Sends emails from sheet data.
 * @param {Partial<Config>} config_overrides Values to override the default config
 */
function sendEmails(
    config_overrides=DEFAULT_CONFIG
) {
    // Load default config with optional overrides
    const config = { ...DEFAULT_CONFIG, ...config_overrides }

    // Prompt the user for the subject line of the email
    const ui = SpreadsheetApp.getUi();
    const response = ui.prompt(
        "Email template",
        "Type or copy/paste the subject line of the Gmail draft message to mail merge with:",
        ui.ButtonSet.OK_CANCEL
    );
    if (response.getSelectedButton() !== ui.Button.OK) return;
    const subjectLine = response.getResponseText();
    if (!subjectLine) return;

    // Get the active sheet
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = spreadsheet.getActiveSheet()

    // Get displayed values in the sheet
    const data = sheet.getDataRange().getDisplayValues();

    // Assumes row 1 contains our column headings
    const rawHeadings = data.shift();
    if (!rawHeadings) throw new Error('Sheet has no data, expected a header row.');
    const headings = rawHeadings.map(s => s.split('\n')[0].trim())
    const duplicates = headings.filter((h, i) => headings.indexOf(h) !== i)
    if (duplicates.length > 0) {
        throw new Error(`Duplicate column headers: ${[...new Set(duplicates)].join(", ")}`)
    }
    // Gets the index of the column named 'Email Status' (Assumes header names are unique)
    // @see http://ramblings.mcpher.com/Home/excelquirks/gooscript/arrayfunctions
    const statusColIdx = headings.indexOf(config.statusColumn);

    // Converts 2d array into an object array
    // See https://stackoverflow.com/a/22917499/1027723
    // For a pretty version, see https://mashe.hawksey.info/?p=17869/#comment-184945
    const registrations = data.map(row => Object.fromEntries(headings.map((key, idx) => [key, row[idx] ?? ''])));

    // Gets the draft Gmail message to use as a template
    const emailTemplate = getGmailTemplateFromDrafts_(subjectLine);

    // Get the parent folder of the sheet
    const parentFolder = getParentFolder(spreadsheet)

    // Get the image folders located next to the sheet
    const imageFolders = getImageFolders(parentFolder, config.imageFolderNames)

    // Validate that all configured column names are found in the spreadsheet
    validateConfiguredColumns(
        headings,
        [
            config.recipientColumn,
            config.boothColumn,
            config.imageNumbersColumn,
            config.statusColumn
        ]
    )

    // Declare range of status messages to write
    const statusRange = sheet.getRange(2, statusColIdx, registrations.length)

    // Loops through all the rows of data
    registrations.forEach((registration, idx) => {
        // Only sends emails if email_sent cell is blank
        if (registration[config.statusColumn] == '') {
            try {
                // Get the booth from the corresponding column
                const booth = registration[config.boothColumn];

                // Get the image folder
                const imageFolder = imageFolders[booth];
                if (!imageFolder) throw new Error(`No image folder for booth "${booth}"`);

                // Get the image numbers from the corresponding column
                const imageNumbersString = registration[config.imageNumbersColumn];

                // Parse the string into a list of numbers
                const fileNames = parseNumbers(imageNumbersString, config.filePrefix, config.fileSuffix);
                if (fileNames.length === 0) throw new Error(`No images specified.`)

                // Get attachments from Google Drive
                const attachments = getAttachments(imageFolder, fileNames);

                // Get the message from the Gmail template
                const msgObj = fillInTemplateFromObject_(emailTemplate.message, registration);

                // See https://developers.google.com/apps-script/reference/gmail/gmail-app#sendEmail(String,String,String,Object)
                // If you need to send emails with unicode/emoji characters change GmailApp for MailApp
                // Uncomment advanced parameters as needed (see docs for limitations)
                GmailApp.sendEmail(registration[config.recipientColumn], msgObj.subject, msgObj.text, {
                    htmlBody: msgObj.html,
                    name: config.senderName,
                    attachments: [...emailTemplate.attachments, ...attachments],
                    inlineImages: emailTemplate.inlineImages
                });

                // Edits cell to record email sent date
                statusRange.getCell(idx + 1, 1).setValue(new Date())
            } catch (e) {
                // modify cell to record error

                statusRange.getCell(idx + 1, 1).setValue(e instanceof Error ? e.message : String(e));
            }
        } else {
            statusRange.getCell(idx + 1, 1).setValue(registration[config.statusColumn]);
        }
    });

    /**
    * @typedef {Object} EmailTemplate
    * @property {EmailMessage} message
    * @property {GoogleAppsScript.Base.BlobSource[]} attachments
    * @property {Record<string, GoogleAppsScript.Base.BlobSource>} inlineImages
    */

    //Record<string, GoogleAppsScript.Gmail.GmailAttachment>
    /**
     * Get a Gmail draft message by matching the subject line.
     * @param {string} subject_line to search for draft message
     * @return {EmailTemplate} containing the subject, plain and html message body and attachments
     */
    function getGmailTemplateFromDrafts_(subject_line) {
        // get drafts
        const drafts = GmailApp.getDrafts();
        // find the first draft that matches subject line
        const draft = drafts.find(draft => draft.getMessage().getSubject() === subject_line)
        if (!draft) throw new Error("Cannot find Gmail draft")
        // get the message object
        const msg = draft.getMessage();

        // Handles inline images and attachments so they can be included in the merge
        // Based on https://stackoverflow.com/a/65813881/1027723
        // Gets all attachments and inline image attachments
        const inlineAttachments = msg.getAttachments({ includeInlineImages: true, includeAttachments: false });
        const attachments = msg.getAttachments({ includeInlineImages: false }).map(gmailAttachment => gmailAttachment.copyBlob());
        const htmlBody = msg.getBody();

        // Creates an inline image object with the image name as key
        // (can't rely on image index as array based on insert order)
        const imagesByName = Object.fromEntries(inlineAttachments.map(image => [image.getName(), image]));

        // Regexp searches for all img string positions with cid
        const imgexp = RegExp('<img.*?src="cid:(.*?)".*?alt="(.*?)"[^\>]+>', 'g');
        const matches = [...htmlBody.matchAll(imgexp)];

        // Map each cid to its attachment
        const imagesByCid = Object.fromEntries(matches.map(([, cid, alt]) => {
            const image = imagesByName[alt];
            if (!image) throw new Error(`No attachment named "${alt}"`)
            return [cid, image.copyBlob()];
        }));

        return {
            message: { subject: subject_line, text: msg.getPlainBody(), html: htmlBody },
            attachments: attachments, inlineImages: imagesByCid
        };
    }

    /**
     * Validate that all configured columns are found in the spreadsheet.
     * If any are missing, throw an error.
     * @param {string[]} headings array of headings in the spreadsheet
     * @param {string[]} configuredColumns array of columns defined in the config
     */
    function validateConfiguredColumns(headings, configuredColumns) {
        const missingColumns = configuredColumns
            .filter(configuredColumn => !headings.includes(configuredColumn))
        if (missingColumns.length > 0) {
            throw new Error(`Missing columns: ${missingColumns.join(", ")}. Found: ${headings.join(", ")}`)
        }
    }

    /**
    * @typedef {Object} EmailMessage
    * @property {string} subject
    * @property {string} text
    * @property {string} html
    */

    /**
     * Fill template string with data object
     * @see https://stackoverflow.com/a/378000/1027723
     * @param {EmailMessage} template message containing {{}} markers which are replaced with data
     * @param {Record<string, string>} data object used to replace {{}} markers
     * @return {EmailMessage} message replaced with data
    */
    function fillInTemplateFromObject_(template, data) {
        // We have two templates one for plain text and the html body
        // Stringifing the object means we can do a global replace
        let template_string = JSON.stringify(template);

        // Token replacement
        template_string = template_string.replace(/{{[^{}]+}}/g, key => {
            return escapeData_(data[key.replace(/[{}]+/g, "")] || "");
        });
        return JSON.parse(template_string);
    }

    /**
     * Escape cell data to make JSON safe
     * @see https://stackoverflow.com/a/9204218/1027723
     * @param {string} str to escape JSON special characters from
     * @return {string} escaped string
    */
    function escapeData_(str) {
        return str
            .replace(/[\\]/g, '\\\\')
            .replace(/[\"]/g, '\\\"')
            .replace(/[\/]/g, '\\/')
            .replace(/[\b]/g, '\\b')
            .replace(/[\f]/g, '\\f')
            .replace(/[\n]/g, '\\n')
            .replace(/[\r]/g, '\\r')
            .replace(/[\t]/g, '\\t');
    };
}
