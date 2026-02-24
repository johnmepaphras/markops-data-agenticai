/**
 * Formats a number into a compact string representation (M, B, T).
 * @param value The numeric value to format
 * @param isCurrency Whether to prefix with currency symbol
 * @returns Formatted string
 */
export function formatCompactNumber(value: number, isCurrency: boolean = false): string {
    const formatter = new Intl.NumberFormat("en-US", {
        notation: "compact",
        compactDisplay: "short",
        maximumFractionDigits: 1,
        ...(isCurrency && { style: "currency", currency: "USD" }),
    });

    return formatter.format(value);
}

/**
 * Formats a number with standard locale-based formatting (commas).
 * @param value The numeric value to format
 * @param isCurrency Whether to prefix with currency symbol
 * @returns Formatted string
 */
export function formatFullNumber(value: number, isCurrency: boolean = false): string {
    const formatter = new Intl.NumberFormat("en-US", {
        style: isCurrency ? "currency" : "decimal",
        currency: "USD",
        minimumFractionDigits: isCurrency ? 0 : 0,
        maximumFractionDigits: isCurrency ? 2 : 2,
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
