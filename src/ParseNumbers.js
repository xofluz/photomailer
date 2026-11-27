/**
 * Parse a string of comma-separated numbers into an array of strings
 * where each string is a number with a prefix and suffix.
 * @param {string} numbersString the string to parse
 * @param {string} filePrefix the prefix for the numbers
 * @param {string} fileSuffix the suffix for the numbers
 */
function parseNumbers(numbersString, filePrefix, fileSuffix) {
    const numbers = numbersString
        .split(",")
        .filter(s => s.trim() !== '')
        .map(Number)
        .map(n => String(n).padStart(4, '0'))
        .map(s => filePrefix + s + fileSuffix)
    return numbers
}
