export function formatValue(value: string, type?: string, format?: boolean): string {
  if (format && !type) {
    return value
      .replace(/_/g, " ")
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  if (!type) return value;

  if (type === "percentage") return `${value}%`;
  if (type === "temperature") return `${value}°`;

  if (type === "number") {
    const num = parseFloat(value);
    return isNaN(num) ? value : num.toFixed(0);
  }

  return value;
}
