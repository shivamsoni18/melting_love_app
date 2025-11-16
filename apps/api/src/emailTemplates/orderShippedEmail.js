export const orderShippedEmail = (name, order, tracking) => `
  <h2>Shipped 🚚</h2>
  <p>Your order <strong>${order.orderId}</strong> has been shipped.</p>
  <p><strong>Tracking ID:</strong> ${tracking.id}</p>
  <p><a href="${tracking.url}">Track your shipment</a></p>
`;

