export const orderConfirmationEmail = (name, order) => `
  <h2>Order Confirmed ✅</h2>
  <p>Hi ${name},</p>
  <p>Your order <strong>${order.orderId}</strong> is confirmed.</p>
  <p><strong>Total:</strong> ₹${order.total}</p>

  <h3>Items:</h3>
  <ul>
    ${order.items.map(i => `<li>${i.qty} × ${i.name} — ₹${i.price}</li>`).join("")}
  </ul>

  <p>We will notify you when your order ships.</p>
`;

