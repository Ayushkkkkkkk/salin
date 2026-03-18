// Algorithm 2: Food recommendation algorithm
// 1) check previous orders of the user
// 2) count the most ordered category
// 3) recommend available food items from that category
export function recommendFoodByTopCategory(previousOrders, availableFoodItems) {
  const categoryCounts = new Map();

  for (const order of previousOrders) {
    for (const item of order.items) {
      const existingCount = categoryCounts.get(item.category) || 0;
      categoryCounts.set(item.category, existingCount + item.quantity);
    }
  }

  if (categoryCounts.size === 0) {
    return availableFoodItems.slice(0, 5);
  }

  let topCategory = "";
  let topCount = 0;
  for (const [category, count] of categoryCounts.entries()) {
    if (count > topCount) {
      topCategory = category;
      topCount = count;
    }
  }

  return availableFoodItems
    .filter((food) => food.category === topCategory && food.isAvailable)
    .slice(0, 6);
}
