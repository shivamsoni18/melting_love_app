export const paymentReceiptEmail = (name, order, payment) => `
  <h2>Payment Successful ✅</h2>
  <p>Hi ${name},</p>
  <p>Payment received for order <strong>${order.orderId}</strong>.</p>
  <p><strong>Amount Paid:</strong> ₹${order.total}</p>
  <p><strong>Payment ID:</strong> ${payment.id}</p>
  <p>Your order is being processed.</p>
`;

