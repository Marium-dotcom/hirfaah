import nodemailer from "nodemailer";

const getTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

export const sendOrderConfirmation = async (order) => {
  const transporter = getTransporter();
  const { customer, items, address, total, orderNumber } = order;

  const itemRows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;">${i.name}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;text-align:center;">${i.qty}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;text-align:right;">${(i.price * i.qty).toFixed(2)} EGP</td>
      </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f5f2ee;font-family:'Segoe UI',Arial,sans-serif;color:#1a1a1a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2ee;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:#c8a84b;padding:24px 32px;text-align:center;">
              <p style="margin:0;font-size:22px;font-weight:700;color:#1a1a1a;letter-spacing:1px;">حِرفة &nbsp;Hirfaah</p>
              <p style="margin:6px 0 0;font-size:12px;color:#1a1a1a;opacity:0.75;letter-spacing:2px;text-transform:uppercase;">Egyptian Handmade Marketplace</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 24px;">
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Order Confirmed!</h1>
              <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
                Hi ${customer.fullName}, thank you for your order. We've received it and will be in touch shortly to confirm delivery.
              </p>

              <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Order Number</p>
              <p style="margin:0 0 24px;font-size:13px;font-family:monospace;background:#f5f2ee;padding:8px 12px;display:inline-block;">${orderNumber}</p>

              <!-- Items table -->
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
                <thead>
                  <tr style="background:#f5f2ee;">
                    <th style="padding:10px 12px;text-align:left;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;">Item</th>
                    <th style="padding:10px 12px;text-align:center;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;">Qty</th>
                    <th style="padding:10px 12px;text-align:right;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;">Price</th>
                  </tr>
                </thead>
                <tbody>${itemRows}</tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="padding:12px;text-align:right;font-weight:600;font-size:14px;">Total</td>
                    <td style="padding:12px;text-align:right;font-weight:700;font-size:15px;color:#c8a84b;">${total.toFixed(2)} EGP</td>
                  </tr>
                </tfoot>
              </table>

              <!-- Delivery address -->
              <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Delivery Address</p>
              <p style="margin:0 0 4px;font-size:14px;">${address.street}${address.building ? ", " + address.building : ""}</p>
              <p style="margin:0 0 24px;font-size:14px;">${address.city}, ${address.governorate}</p>

              <!-- Payment -->
              <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Payment</p>
              <p style="margin:0 0 32px;font-size:14px;">Cash on delivery</p>

              <p style="margin:0;font-size:14px;color:#6b6b6b;">
                Questions? Reply to this email or contact us at
                <a href="mailto:${process.env.SMTP_USER}" style="color:#c8a84b;text-decoration:none;">${process.env.SMTP_USER}</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f5f2ee;padding:20px 32px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9b9b9b;">© ${new Date().getFullYear()} Hirfaah. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: customer.email,
    subject: `Order confirmed — Hirfaah ${orderNumber}`,
    html,
  });
};
