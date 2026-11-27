/**
 * Parse a string of comma-separated numbers into an array of strings
 * where each string is a number with a prefix and suffix.
 * @param {string} numbersString the string to parse
 * @param {string} filePrefix the prefix for the numbers
 * @param {string} fileSuffix the suffix for the numbers
 * @returns {string[]}
 */
function parseNumbers(numbersString, filePrefix, fileSuffix) {
    const pieces = numbersString
        .split(",")
        .map(s => s.trim())
        .filter(s => s !== '')

    const numberPattern = /^\d+$/
    const badPieces = pieces.filter(s => !numberPattern.test(s))
    if (badPieces.length > 0) {
        throw new Error(`Invalid image numbers: ${badPieces.join(", ")}`)
    }

    const formattedNumbers = pieces
        .map(Number)
        .map(n => String(n).padStart(4, '0'))
        .map(s => filePrefix + s + fileSuffix)
    return [...new Set(formattedNumbers)]
}
