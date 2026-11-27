/**
 * @typedef {Object} Config
 * @property {string} recipientColumn
 * @property {string} statusColumn
 * @property {string} boothColumn
 * @property {string} imageNumbersColumn
 * @property {number} numberLength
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
    numberLength: 4,
    filePrefix: "IMG_",
    fileSuffix: ".jpg",
    imageFolderNames: ["A", "B"],
    senderName: 'PF Foto'
}
