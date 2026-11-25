/**
 * @typedef {Object} Config
 * @property {string} recipientColumn
 * @property {string} statusColumn
 * @property {string} boothColumn
 * @property {string} imageNumbersColumn
 * @property {string} filePrefix
 * @property {string} fileSuffix
 * @property {string[]} imageFolderNames
 * @property {string} senderName
 */

/** @type {Config} */
const DEFAULT_CONFIG = {
    recipientColumn: "Email",
    statusColumn: "Images Sent",
    boothColumn: "Booth",
    imageNumbersColumn: "Image Numbers",
    filePrefix: "IMG_",
    fileSuffix: ".jpg",
    imageFolderNames: ["A", "B"],
    senderName: 'PF Foto'
}
