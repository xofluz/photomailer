/**
 * Parse a string of comma-separated numbers into an array of strings
 * where each string is a zero-pre-padded number at the specified length with a prefix and suffix.
 * @param {string} numbersString the string to parse
 * @param {number} numberLength the length of the numbers used for checking and zero-padding
 * @param {string} filePrefix the prefix for the numbers
 * @param {string} fileSuffix the suffix for the numbers
 * @returns {string[]} the formatted numbers
 */
function parseNumbers_(numbersString, numberLength, filePrefix, fileSuffix) {
    const pieces = numbersString
        .split(",")
        .map(s => s.trim())
        .filter(s => s !== '')

    const numberPattern = RegExp(`^\\d{1,${numberLength}}$`)
    const badPieces = pieces.filter(s => !numberPattern.test(s))
    if (badPieces.length > 0) {
        throw new Error(`Invalid image numbers: ${badPieces.join(", ")}`)
    }

    const formattedNumbers = pieces
        .map(Number)
        .map(n => String(n).padStart(numberLength, '0'))
        .map(s => filePrefix + s + fileSuffix)
    return [...new Set(formattedNumbers)]
}
