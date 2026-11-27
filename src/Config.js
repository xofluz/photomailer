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
    recipientColumn: "Email address",
    statusColumn: "Images Sent",
    boothColumn: "Photo Booth",
    imageNumbersColumn: "Photo Number",
    filePrefix: "IMG_",
    fileSuffix: ".jpg",
    imageFolderNames: ["A", "B"],
    senderName: 'PF Foto'
}
