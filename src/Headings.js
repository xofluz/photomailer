/**
 * Parse headings from the first spreadsheet row. Throw an error if duplicates are found, not counting empty headings.
 * @param {string[]} rawHeadings
 * @returns {string[]}
 */
function parseHeadings_(rawHeadings) {
    const headings = rawHeadings.map(s => s.split('\n')[0].trim())
    const namedHeadings = headings.filter(h => h !== '')
    const duplicateHeadings = namedHeadings.filter((h, i) => namedHeadings.indexOf(h) !== i)
    if (duplicateHeadings.length > 0) {
        throw new Error(`Duplicate column headers: ${[...new Set(duplicateHeadings)].join(", ")}`)
    }
    return headings
}

/**
 * Validate that all configured columns are found in the spreadsheet.
 * If any are missing, throw an error.
 * @param {string[]} headings array of headings in the spreadsheet
 * @param {string[]} configuredColumns array of columns defined in the config
 */
function validateConfiguredColumns_(headings, configuredColumns) {
    const missingColumns = configuredColumns
        .filter(configuredColumn => !headings.includes(configuredColumn))
    if (missingColumns.length > 0) {
        throw new Error(`Missing columns: ${missingColumns.join(", ")}. Found: ${headings.filter(h => h !== '').join(", ")}`)
    }
}
