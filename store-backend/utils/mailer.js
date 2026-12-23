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

const paymentLabel = (order) =>
  order.paymentMethod === "paymob"
    ? order.paymentStatus === "paid"
      ? "Paid online (card / wallet)"
      : "Online payment (card / wallet)"
    : "Cash on delivery";

export const sendOrderReceived = async (order) => {
  const transporter = getTransporter();
  const { customer, items, address, total, orderNumber } = order;

  const itemRows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;">${i.name}${optionsLine(i)}</td>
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
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">We've received your order!</h1>
              <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
                Hi ${customer.fullName}, thank you for your order. It is currently <strong>pending</strong> — our team is reviewing it, and we'll email you as soon as it's confirmed.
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
              <p style="margin:0 0 32px;font-size:14px;">${paymentLabel(order)}</p>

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
    subject: `Order received — Hirfaah ${orderNumber}`,
    html,
  });
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// "Size: M · Color: Red" under the item name, so whoever packs the order can
// see the customer's picks without opening the dashboard. Escaped because
// the text is seller-authored rather than ours.
const optionsLine = (item) =>
  item.selectedOptions?.length
    ? `<br /><span style="font-size:12px;color:#6b6b6b;">${item.selectedOptions
        .map((o) => `${escapeHtml(o.name)}: ${escapeHtml(o.value)}`)
        .join(" &middot; ")}</span>`
    : "";

const buildItemRows = (items, showStore = false) =>
  items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;">${i.name}${optionsLine(i)}</td>
        ${showStore ? `<td style="padding:8px 12px;border-bottom:1px solid #f0ede8;color:#6b6b6b;">${i.storeName || "—"}</td>` : ""}
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;text-align:center;">${i.qty}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;text-align:right;">${(i.price * i.qty).toFixed(2)} EGP</td>
      </tr>`
    )
    .join("");

const emailWrapper = (body) => `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#f5f2ee;font-family:'Segoe UI',Arial,sans-serif;color:#1a1a1a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2ee;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;max-width:600px;width:100%;">
        <tr>
          <td style="background:#c8a84b;padding:24px 32px;text-align:center;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#1a1a1a;letter-spacing:1px;">حِرفة &nbsp;Hirfaah</p>
            <p style="margin:6px 0 0;font-size:12px;color:#1a1a1a;opacity:0.75;letter-spacing:2px;text-transform:uppercase;">Egyptian Handmade Marketplace</p>
          </td>
        </tr>
        <tr><td style="padding:36px 32px 24px;">${body}</td></tr>
        <tr>
          <td style="background:#f5f2ee;padding:20px 32px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9b9b9b;">© ${new Date().getFullYear()} Hirfaah. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

export const sendSellerNotification = async (sellerName, sellerEmail, sellerItems, order) => {
  const transporter = getTransporter();
  const { orderNumber, customer, address } = order;
  const sellerTotal = sellerItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">You have a new order!</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      Hi ${sellerName}, a customer just purchased your product(s) on Hirfaah.
    </p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Order Number</p>
    <p style="margin:0 0 24px;font-size:13px;font-family:monospace;background:#f5f2ee;padding:8px 12px;display:inline-block;">${orderNumber}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Store</p>
    <p style="margin:0 0 24px;font-size:14px;">${sellerItems[0]?.storeName || "—"}</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <thead>
        <tr style="background:#f5f2ee;">
          <th style="padding:10px 12px;text-align:left;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Item</th>
          <th style="padding:10px 12px;text-align:center;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Qty</th>
          <th style="padding:10px 12px;text-align:right;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Price</th>
        </tr>
      </thead>
      <tbody>${buildItemRows(sellerItems)}</tbody>
      <tfoot>
        <tr>
          <td colspan="2" style="padding:12px;text-align:right;font-weight:600;font-size:14px;">Your Total</td>
          <td style="padding:12px;text-align:right;font-weight:700;font-size:15px;color:#c8a84b;">${sellerTotal.toFixed(2)} EGP</td>
        </tr>
      </tfoot>
    </table>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Customer</p>
    <p style="margin:0 0 4px;font-size:14px;">${customer.fullName}</p>
    <p style="margin:0 0 4px;font-size:14px;">${customer.phone}</p>
    <p style="margin:0 0 24px;font-size:14px;">${customer.email}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Delivery Address</p>
    <p style="margin:0 0 4px;font-size:14px;">${address.street}${address.building ? ", " + address.building : ""}</p>
    <p style="margin:0 0 24px;font-size:14px;">${address.city}, ${address.governorate}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Payment</p>
    <p style="margin:0 0 32px;font-size:14px;">${paymentLabel(order)}</p>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">Please prepare the item(s) for delivery as soon as possible.</p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: sellerEmail,
    subject: `New order ${orderNumber} — Hirfaah`,
    html: emailWrapper(body),
  });
};

export const sendApplicationNotification = async (fields, files) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const transporter = getTransporter();

  const row = (label, value) =>
    `<tr>
      <td style="padding:8px 12px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap;vertical-align:top;border-bottom:1px solid #f0ede8;">${label}</td>
      <td style="padding:8px 12px;font-size:14px;color:#1a1a1a;border-bottom:1px solid #f0ede8;">${value || "—"}</td>
    </tr>`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">New Seller Application</h1>
    <p style="margin:0 0 28px;font-size:14px;color:#6b6b6b;">A new seller has applied to join Hirfaah. Review the details below.</p>

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Personal Information</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      ${row("Full Name", fields.fullName)}
      ${row("Email", fields.email)}
      ${row("Phone", fields.phone)}
      ${row("National ID", fields.nationalId)}
      ${row("City / Governorate", fields.city)}
    </table>

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Store Information</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      ${row("Store Name", fields.storeName)}
      ${row("Craft Category", fields.craftCategory)}
      ${row("Description", fields.storeDescription)}
    </table>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">National ID images are attached to this email.</p>`;

  const attachments = files
    .filter(Boolean)
    .map((file) => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype,
    }));

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: `New seller application — ${fields.fullName}`,
    html: emailWrapper(body),
    attachments,
  });
};

export const sendPasswordResetEmail = async (user, resetUrl) => {
  const transporter = getTransporter();

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Reset your password</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      Hi ${user.name}, we received a request to reset your Hirfaah password. Click the button below to choose a new one.
    </p>

    <a href="${resetUrl}" style="display:inline-block;background:#c8a84b;color:#1a1a1a;padding:14px 28px;font-size:14px;font-weight:600;text-decoration:none;margin-bottom:24px;">
      Reset Password
    </a>

    <p style="margin:0 0 8px;font-size:13px;color:#6b6b6b;">
      Or copy this link into your browser:
    </p>
    <p style="margin:0 0 24px;font-size:12px;font-family:monospace;background:#f5f2ee;padding:10px 12px;word-break:break-all;">${resetUrl}</p>

    <p style="margin:0;font-size:13px;color:#6b6b6b;">
      This link expires in <strong>1 hour</strong>. If you didn't request a password reset, you can safely ignore this email.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: "Reset your Hirfaah password",
    html: emailWrapper(body),
  });
};

export const sendProductApprovalNotification = async (product, seller) => {
  const transporter = getTransporter();
  const image = product.images?.[0]?.url;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Your product is live!</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      Hi ${seller.name}, your product has been reviewed and approved by the Hirfaah team. It is now visible to shoppers.
    </p>

    ${image ? `<img src="${image}" alt="${product.name}" style="width:100%;max-height:240px;object-fit:cover;margin-bottom:24px;" />` : ""}

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Product</p>
    <p style="margin:0 0 4px;font-size:16px;font-weight:600;color:#1a1a1a;">${product.name}</p>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">${product.price} EGP &nbsp;·&nbsp; ${product.stock} in stock</p>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Questions? Contact us at <a href="mailto:${process.env.SMTP_USER}" style="color:#c8a84b;text-decoration:none;">${process.env.SMTP_USER}</a>.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: seller.email,
    subject: `Product approved — "${product.name}" is now live on Hirfaah`,
    html: emailWrapper(body),
  });
};

export const sendStoreApprovalNotification = async (store, seller) => {
  const transporter = getTransporter();

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Your store is approved!</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      Hi ${seller.name}, your store has been reviewed and approved by the Hirfaah team. Shoppers can now discover it on the marketplace.
    </p>

    ${store.logo ? `<img src="${store.logo}" alt="${store.name}" style="width:100%;max-height:180px;object-fit:cover;margin-bottom:24px;" />` : ""}

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Store</p>
    <p style="margin:0 0 4px;font-size:16px;font-weight:600;color:#1a1a1a;">${store.name}</p>
    ${store.description ? `<p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">${store.description}</p>` : ""}

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Questions? Contact us at <a href="mailto:${process.env.SMTP_USER}" style="color:#c8a84b;text-decoration:none;">${process.env.SMTP_USER}</a>.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: seller.email,
    subject: `Store approved — "${store.name}" is now live on Hirfaah`,
    html: emailWrapper(body),
  });
};

export const sendStoreUpdateNotification = async (store, seller) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const transporter = getTransporter();

  const row = (label, value) =>
    `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap;">${label}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:14px;color:#1a1a1a;">${value ?? "—"}</td>
    </tr>`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Store Updated</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      A seller has updated their store. It has been automatically set to <strong>pending</strong> and is awaiting your review.
    </p>

    ${store.logo ? `<img src="${store.logo}" alt="${store.name}" style="width:100%;max-height:180px;object-fit:cover;margin-bottom:24px;" />` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Store Details</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Store Name", store.name)}
        ${row("Arabic Name", store.nameAr || "—")}
        ${row("Slug", store.slug)}
        ${row("Contact Email", store.contactEmail || "—")}
        ${row("Contact Phone", store.contactPhone || "—")}
        ${row("Address", store.address?.city ? `${store.address.city}, Egypt` : "—")}
      </tbody>
    </table>

    ${store.description ? `
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Description</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;">${store.description}</p>` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Seller</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Name", seller.name)}
        ${row("Email", seller.email)}
      </tbody>
    </table>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Log in to the admin dashboard to review and approve the updated store.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: `Store updated — "${store.name}" by ${seller.name}`,
    html: emailWrapper(body),
  });
};

export const sendNewProductNotification = async (product, seller, store) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const transporter = getTransporter();
  const image = product.images?.[0]?.url;

  const row = (label, value) =>
    `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap;">${label}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:14px;color:#1a1a1a;">${value ?? "—"}</td>
    </tr>`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">New Product Submitted</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      A seller has posted a new product. It is awaiting your review before it goes live.
    </p>

    ${image ? `<img src="${image}" alt="${product.name}" style="width:100%;max-height:240px;object-fit:cover;margin-bottom:24px;" />` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Product Details</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Name", product.name)}
        ${row("Arabic Name", product.nameAr || "—")}
        ${row("Price", `${product.price} EGP`)}
        ${row("Stock", product.stock)}
        ${row("SKU", product.sku || "—")}
        ${row("Slug", product.slug)}
      </tbody>
    </table>

    ${product.shortDescription ? `
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Short Description</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;">${product.shortDescription}</p>` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Seller & Store</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Seller", seller.name)}
        ${row("Seller Email", seller.email)}
        ${row("Store", store.name)}
      </tbody>
    </table>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Log in to the admin dashboard to review and approve this product.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: `New product — "${product.name}" by ${seller.name}`,
    html: emailWrapper(body),
  });
};

export const sendProductUpdateNotification = async (product, seller, store) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const transporter = getTransporter();
  const image = product.images?.[0]?.url;

  const row = (label, value) =>
    `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap;">${label}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:14px;color:#1a1a1a;">${value ?? "—"}</td>
    </tr>`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Product Updated</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      A seller has updated a product. It has been automatically unpublished and is pending your review.
    </p>

    ${image ? `<img src="${image}" alt="${product.name}" style="width:100%;max-height:240px;object-fit:cover;margin-bottom:24px;" />` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Product Details</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Name", product.name)}
        ${row("Arabic Name", product.nameAr || "—")}
        ${row("Price", `${product.price} EGP`)}
        ${row("Stock", product.stock)}
        ${row("SKU", product.sku || "—")}
        ${row("Slug", product.slug)}
      </tbody>
    </table>

    ${product.shortDescription ? `
    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Short Description</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;">${product.shortDescription}</p>` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Seller & Store</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Seller", seller.name)}
        ${row("Seller Email", seller.email)}
        ${row("Store", store.name)}
      </tbody>
    </table>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Log in to the admin dashboard to review and re-approve this product.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: `Product updated — "${product.name}" by ${seller.name}`,
    html: emailWrapper(body),
  });
};

const orderStatusContent = {
  pending: {
    subject: (orderNumber) => `Order update — Hirfaah ${orderNumber}`,
    title: "Your order status was updated",
    message: (name) =>
      `Hi ${name}, the status of your order has been updated to <strong>pending</strong>. We'll keep you posted as it moves along.`,
  },
  confirmed: {
    subject: (orderNumber) => `Order confirmed — Hirfaah ${orderNumber}`,
    title: "Your order is confirmed!",
    message: (name) =>
      `Hi ${name}, good news — your order has been confirmed and our artisans are preparing it for delivery.`,
  },
  shipped: {
    subject: (orderNumber) => `Order shipped — Hirfaah ${orderNumber}`,
    title: "Your order is on its way!",
    message: (name) =>
      `Hi ${name}, your order has been shipped and is on its way to you. Please keep your phone nearby — our courier will contact you on delivery.`,
  },
  delivered: {
    subject: (orderNumber) => `Order delivered — Hirfaah ${orderNumber}`,
    title: "Your order has been delivered",
    message: (name) =>
      `Hi ${name}, your order has been delivered. We hope you love your handmade items — thank you for supporting Egyptian artisans!`,
  },
  cancelled: {
    subject: (orderNumber) => `Order cancelled — Hirfaah ${orderNumber}`,
    title: "Your order has been cancelled",
    message: (name) =>
      `Hi ${name}, your order has been cancelled. If you didn't request this or have any questions, please contact us and we'll be happy to help.`,
  },
};

export const sendOrderStatusUpdate = async (order) => {
  const content = orderStatusContent[order.status];
  if (!content) return;

  const transporter = getTransporter();
  const { customer, orderNumber, status, items, total } = order;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">${content.title}</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">${content.message(customer.fullName)}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Order Number</p>
    <p style="margin:0 0 24px;font-size:13px;font-family:monospace;background:#f5f2ee;padding:8px 12px;display:inline-block;">${orderNumber}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Status</p>
    <p style="margin:0 0 24px;font-size:14px;font-weight:600;text-transform:capitalize;">${status}</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <thead>
        <tr style="background:#f5f2ee;">
          <th style="padding:10px 12px;text-align:left;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Item</th>
          <th style="padding:10px 12px;text-align:center;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Qty</th>
          <th style="padding:10px 12px;text-align:right;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Price</th>
        </tr>
      </thead>
      <tbody>${buildItemRows(items)}</tbody>
      <tfoot>
        <tr>
          <td colspan="2" style="padding:12px;text-align:right;font-weight:600;font-size:14px;">Total</td>
          <td style="padding:12px;text-align:right;font-weight:700;font-size:15px;color:#c8a84b;">${total.toFixed(2)} EGP</td>
        </tr>
      </tfoot>
    </table>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Questions? Reply to this email or contact us at
      <a href="mailto:${process.env.SMTP_USER}" style="color:#c8a84b;text-decoration:none;">${process.env.SMTP_USER}</a>.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: customer.email,
    subject: content.subject(orderNumber),
    html: emailWrapper(body),
  });
};

export const sendReviewRequest = async (order, reviewUrl) => {
  const transporter = getTransporter();
  const { customer, orderNumber, items } = order;

  const itemsList = items
    .map(
      (i) => `
      <tr>
        ${i.image ? `<td style="padding:8px 12px;border-bottom:1px solid #f0ede8;width:56px;"><img src="${i.image}" alt="${i.name}" width="48" height="48" style="display:block;object-fit:cover;" /></td>` : `<td style="padding:8px 12px;border-bottom:1px solid #f0ede8;width:56px;"></td>`}
        <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:14px;">${i.name}</td>
      </tr>`
    )
    .join("");

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Your order has been delivered — how was it?</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      Hi ${customer.fullName}, your order <strong>${orderNumber}</strong> has been delivered.
      We hope you love your handmade items — we'd love to hear what you think, and your review helps our artisans grow.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:28px;">
      <tbody>${itemsList}</tbody>
    </table>

    <a href="${reviewUrl}" style="display:inline-block;background:#c8a84b;color:#1a1a1a;padding:14px 28px;font-size:14px;font-weight:600;text-decoration:none;margin-bottom:24px;">
      Write a Review
    </a>

    <p style="margin:0 0 8px;font-size:13px;color:#6b6b6b;">
      Or copy this link into your browser:
    </p>
    <p style="margin:0 0 24px;font-size:12px;font-family:monospace;background:#f5f2ee;padding:10px 12px;word-break:break-all;">${reviewUrl}</p>

    <p style="margin:0;font-size:13px;color:#6b6b6b;">
      This link is personal to your order and expires in <strong>60 days</strong>.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: customer.email,
    subject: `Order delivered — how was it? Hirfaah ${orderNumber}`,
    html: emailWrapper(body),
  });
};

// Sent to the admin only -- a seller reporting whether their part of an
// order reached the customer. The order's real status (and the customer's
// own email) stays with the admin, so nothing here goes to the buyer.
export const sendDeliveryReportNotification = async (
  order,
  report,
  storeName,
  sellerName
) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const transporter = getTransporter();
  const { orderNumber, customer, address } = order;
  const delivered = report.status === "delivered";

  const row = (label, value) =>
    `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:0.5px;white-space:nowrap;vertical-align:top;">${label}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede8;font-size:14px;color:#1a1a1a;">${value || "—"}</td>
    </tr>`;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Seller Delivery Report</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">
      <strong>${storeName || sellerName}</strong> reported on order <strong>${orderNumber}</strong>.
      The order's status has <em>not</em> been changed — update it yourself from the admin dashboard.
    </p>

    <p style="margin:0 0 24px;padding:14px 16px;font-size:16px;font-weight:700;background:${delivered ? "#eef8f0" : "#fdeeee"};color:${delivered ? "#1e7a3c" : "#a32020"};border:1px solid ${delivered ? "#bfe3c9" : "#f2c4c4"};">
      ${delivered ? "✔ Delivered to the customer" : "✕ Not delivered"}
    </p>

    ${report.note ? `
    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Seller's note</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;background:#f5f2ee;padding:12px 14px;">${report.note}</p>` : ""}

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Report</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Order", orderNumber)}
        ${row("Store", storeName)}
        ${row("Seller", sellerName)}
        ${row("Order status", order.status)}
        ${row("Payment", paymentLabel(order))}
      </tbody>
    </table>

    <p style="margin:0 0 8px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#1a1a1a;">Customer</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <tbody>
        ${row("Name", customer.fullName)}
        ${row("Phone", customer.phone)}
        ${row("Email", customer.email)}
        ${row("Address", `${address.street}${address.building ? ", " + address.building : ""}, ${address.city}, ${address.governorate}`)}
      </tbody>
    </table>

    <p style="margin:0;font-size:14px;color:#6b6b6b;">
      Log in to the admin dashboard to review this report and set the order's final status.
    </p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: `${delivered ? "Delivered" : "Not delivered"} — order ${orderNumber} reported by ${storeName || sellerName}`,
    html: emailWrapper(body),
  });
};

export const sendAdminNotification = async (order, enrichedItems) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  const transporter = getTransporter();
  const { orderNumber, customer, address, total } = order;
  const displayItems = enrichedItems ?? order.items;

  const body = `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">New Order Received</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b6b6b;">A new order has been placed on Hirfaah.</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Order Number</p>
    <p style="margin:0 0 24px;font-size:13px;font-family:monospace;background:#f5f2ee;padding:8px 12px;display:inline-block;">${orderNumber}</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ede8;margin-bottom:24px;">
      <thead>
        <tr style="background:#f5f2ee;">
          <th style="padding:10px 12px;text-align:left;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Item</th>
          <th style="padding:10px 12px;text-align:left;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Store</th>
          <th style="padding:10px 12px;text-align:center;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Qty</th>
          <th style="padding:10px 12px;text-align:right;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;">Price</th>
        </tr>
      </thead>
      <tbody>${buildItemRows(displayItems, true)}</tbody>
      <tfoot>
        <tr>
          <td colspan="3" style="padding:12px;text-align:right;font-weight:600;font-size:14px;">Total</td>
          <td style="padding:12px;text-align:right;font-weight:700;font-size:15px;color:#c8a84b;">${total.toFixed(2)} EGP</td>
        </tr>
      </tfoot>
    </table>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Customer</p>
    <p style="margin:0 0 4px;font-size:14px;">${customer.fullName} — ${customer.phone}</p>
    <p style="margin:0 0 24px;font-size:14px;">${customer.email}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Delivery Address</p>
    <p style="margin:0 0 4px;font-size:14px;">${address.street}${address.building ? ", " + address.building : ""}</p>
    <p style="margin:0 0 24px;font-size:14px;">${address.city}, ${address.governorate}</p>

    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6b6b6b;text-transform:uppercase;letter-spacing:1px;">Payment</p>
    <p style="margin:0;font-size:14px;">${paymentLabel(order)}</p>`;

  await transporter.sendMail({
    from: `"Hirfaah" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: `New order ${orderNumber} — Hirfaah`,
    html: emailWrapper(body),
  });
};
