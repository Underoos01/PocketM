/**
 * Formats a number according to the Indian Numbering System
 * Example: 123456 -> "1,23,456"
 * Supports optional decimals.
 */
export function formatIndianNumber(num: number, decimals: number = 0): string {
  if (isNaN(num)) return '0';
  const isNegative = num < 0;
  const absNum = Math.abs(num);

  const parts = absNum.toFixed(decimals).split('.');
  let integerPart = parts[0];
  const decimalPart = parts.length > 1 && decimals > 0 ? '.' + parts[1] : '';

  // Indian grouping: last 3 digits, then groups of 2
  if (integerPart.length > 3) {
    const lastThree = integerPart.substring(integerPart.length - 3);
    const otherNumbers = integerPart.substring(0, integerPart.length - 3);
    const formattedOther = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    integerPart = formattedOther + ',' + lastThree;
  }

  return (isNegative ? '-' : '') + integerPart + decimalPart;
}

/**
 * Returns formatted string with ₹ prefix
 */
export function formatINR(amount: number, showDecimals: boolean = false): string {
  const formatted = formatIndianNumber(amount, showDecimals ? 2 : 0);
  return `₹${formatted}`;
}

/**
 * Days remaining in current calendar month
 */
export function getDaysLeftInMonth(): number {
  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const diffDays = endOfMonth.getDate() - now.getDate() + 1;
  return Math.max(diffDays, 1);
}

/**
 * Calculate recommended safe daily spend
 */
export function calculateSafeDailySpend(
  totalLiquidBalance: number,
  pendingDues: number = 0
): { dailySafe: number; daysLeft: number; discretionary: number } {
  const daysLeft = getDaysLeftInMonth();
  const discretionary = Math.max(0, totalLiquidBalance - pendingDues);
  const dailySafe = Math.floor(discretionary / daysLeft);
  return { dailySafe, daysLeft, discretionary };
}

/**
 * Format relative date (Today, Yesterday, or 24 Oct)
 */
export function formatRelativeDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) return 'Today';

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) return 'Yesterday';

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return dateStr;
  }
}
