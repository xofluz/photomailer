/**
 * Utility function to get exactly one resource and fail if any names doesn't resolve to exactly one
 * @template T
 * @param {string[]} names names of resources to look up
 * @param {(name: string) => readonly T[]} lookup function to perform the lookup
 * @param {string} kinds plural noun for error messages, e.g. "folders"
 * @returns {T[]} exactly one match per name, in order
 */
function getExactlyOne_(names, lookup, kinds) {
    const record = names
        .map(name => (
            {name, matches: lookup(name)}
        ))

    const missing = record
        .filter(({matches}) => matches.length === 0)
        .map(({name}) => name)
    if (missing.length > 0) {
        throw new Error(`Missing ${kinds}: ${missing.join(", ")}`)
    }

    const nonUnique = record
        .filter(({matches}) => matches.length > 1)
        .map(({name}) => name)
    if (nonUnique.length > 0) {
        throw new Error(`Multiple ${kinds} found with the same name: ${nonUnique.join(", ")}`)
    }

    return record.map(({matches}) => matches[0])
}

/**
 * Get specified images from a Google Drive Folder as a readonly BlobSource[]
 * @param {GoogleAppsScript.Drive.Folder} imageFolder the Drive folder containing the images
 * @param {string[]} fileNames the numbers of the images to return
 * @return {readonly GoogleAppsScript.Base.BlobSource[]} the images to be attached to an email
 */
function getAttachments_(imageFolder, fileNames) {
    return getExactlyOne_(
        fileNames,
        name => immutableArray_(imageFolder.getFilesByName(name)),
        "images"
    ).map(file => file.getBlob())
}

/**
 * Get specified Google Drive Folders from a parent Folder as a record from folder name to Folder.
 * @param {GoogleAppsScript.Drive.Folder} parentFolder parent folder of the image folders
 * @param {string[]} imageFolderNames names of the image folders
 * @returns {Record<string, GoogleAppsScript.Drive.Folder>} the image folders which match the given names
 */
function getImageFolders_(parentFolder, imageFolderNames) {
    const folders = getExactlyOne_(
        imageFolderNames,
        name => immutableArray_(parentFolder.getFoldersByName(name)),
        "folders"
    )
    return Object.fromEntries(imageFolderNames.map((name, i) => [name, folders[i]]))
}

/**
 * Get parent folder of a sheet
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @returns {GoogleAppsScript.Drive.Folder} the parent folder of the spreadsheet
 */
function getParentFolder_(spreadsheet) {
    const parentFolders = immutableArray_(DriveApp.getFileById(spreadsheet.getId()).getParents())

    if (parentFolders.length === 0) throw new Error(`No parent parent folder found for sheet`)
    if (parentFolders.length > 1) throw new Error(`More than one parent folder found for sheet`)

    return parentFolders[0]
}
