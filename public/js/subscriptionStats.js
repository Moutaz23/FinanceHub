const calculateSubscriptionStats = (subscriptions) => {
  let yearlyCosts = 0;
  let activeCount = 0;
  let inactiveCount = 0;
  for (const subscription of subscriptions) {
    if (subscription.active) {
      activeCount++;

      if (subscription.interval === "monthly") {
        yearlyCosts += subscription.amount * 12;
      } else {
        yearlyCosts += subscription.amount;
      }
    } else {
      inactiveCount++;
    }
  }

  return {
    yearlyCosts,
    monthlyCosts: yearlyCosts / 12,
    activeCount,
    inactiveCount,
  };
};

export { calculateSubscriptionStats };
