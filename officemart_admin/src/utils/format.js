// Utility formatting functions
export function formatPrice(price) {
  if (price === undefined || price === null || isNaN(price)) return '';
  return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
}
