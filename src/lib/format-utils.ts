/**
 * Formats a number into a compact string representation (M, B, T).
 * @param value The numeric value to format
 * @param isCurrency Whether to prefix with currency symbol
 * @param currencyCode The currency code to use (default INR)
 * @returns Formatted string
 */
export function formatCompactNumber(
    value: number,
    isCurrency: boolean = false,
    currencyCode: string = "INR"
): string {
    const locale = currencyCode === "INR" ? "en-IN" : "en-US";
    const formatter = new Intl.NumberFormat(locale, {
        notation: "compact",
        compactDisplay: "short",
        maximumFractionDigits: 1,
        ...(isCurrency && { style: "currency", currency: currencyCode }),
    });

    return formatter.format(value);
}

/**
 * Formats a number with standard locale-based formatting (commas).
 * @param value The numeric value to format
 * @param isCurrency Whether to prefix with currency symbol
 * @param currencyCode The currency code to use (default INR)
 * @returns Formatted string
 */
export function formatFullNumber(
    value: number,
    isCurrency: boolean = false,
    currencyCode: string = "INR",
    decimals: number = 2
): string {
    const locale = currencyCode === "INR" ? "en-IN" : "en-US";
    const formatter = new Intl.NumberFormat(locale, {
        style: isCurrency ? "currency" : "decimal",
        currency: currencyCode,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

    return formatter.format(value);
}

/**
 * Formats a date string or object to US format MM/DD/YYYY.
 */
export function formatUSDate(date: string | Date | number): string {
    return new Intl.DateTimeFormat("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
    }).format(new Date(date));
}
