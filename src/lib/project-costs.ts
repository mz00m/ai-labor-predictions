import costs from "@/data/hosting-costs.json";

// Accumulate recorded amounts in cents, never extrapolate a monthly rate
// from the last expense review to the current build date.
export const projectCosts = costs.categories.flatMap(category => category.services)
  .filter(service => service.startDate <= costs.lastUpdated && service.oneTimeCost > 0)
  .map(service => ({
    name: service.name,
    cents: Math.round(service.oneTimeCost * 100),
    estimated: service.costType === "estimate",
  }))
  .sort((a, b) => b.cents - a.cents);

export const costThrough = costs.lastUpdated;
export const totalCents = projectCosts.reduce((total, item) => total + item.cents, 0);
