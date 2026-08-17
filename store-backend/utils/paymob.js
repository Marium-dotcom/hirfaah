import crypto from "crypto";

const getBaseUrl = () =>
  (process.env.PAYMOB_BASE_URL || "https://accept.paymob.com").replace(/\/$/, "");

const toCents = (amount) => Math.round(Number(amount || 0) * 100);

const requiredText = (value, fallback = "NA") => {
  const text = String(value || "").trim();
  return text || fallback;
};

export const isPaymobConfigured = () =>
  Boolean(
    process.env.PAYMOB_SECRET_KEY &&
      process.env.PAYMOB_PUBLIC_KEY &&
      Number.isInteger(Number(process.env.PAYMOB_INTEGRATION_ID)) &&
      process.env.PAYMOB_HMAC_SECRET
  );

export const createPaymobIntention = async (order) => {
  const [firstName, ...restOfName] = requiredText(
    order.customer.fullName,
    "Customer"
  ).split(/\s+/);
  const lastName = restOfName.join(" ") || firstName;

  const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
  const serverUrl = (process.env.SERVER_URL || "").replace(/\/$/, "");
  const paymentIntegrationId = Number(process.env.PAYMOB_INTEGRATION_ID);

  const intentionItems = order.items.map((item) => ({
    name: requiredText(item.name, "Product"),
    // Unit price, not the line total: Paymob multiplies by `quantity`
    // itself and rejects the intention with 406 unmatched_item_prices
    // unless sum(amount * quantity) equals the declared `amount` below.
    amount: toCents(item.price),
    description: requiredText(item.slug, "Order item"),
    quantity: Number(item.qty) || 1,
  }));

  if (order.shippingTotal > 0) {
    intentionItems.push({
      name: "Shipping",
      amount: toCents(order.shippingTotal),
      description: "Delivery fees",
      quantity: 1,
    });
  }

  if (order.serviceFee > 0) {
    intentionItems.push({
      name: "Service fee",
      amount: toCents(order.serviceFee),
      description: "Platform service fee",
      quantity: 1,
    });
  }

  const amount = intentionItems.reduce((sum, item) => sum + item.amount * item.quantity, 0);

  const body = {
    // Paymob amounts are in cents
    amount,
    currency: "EGP",
    payment_methods: [paymentIntegrationId],
    items: intentionItems,
    billing_data: {
      first_name: firstName,
      last_name: lastName,
      phone_number: requiredText(order.customer.phone),
      email: requiredText(order.customer.email, "customer@example.com"),
      street: requiredText(order.address.street),
      building: requiredText(order.address.building),
      floor: "NA",
      apartment: "NA",
      postal_code: "NA",
      shipping_method: "NA",
      city: requiredText(order.address.city),
      state: requiredText(order.address.governorate),
      country: "EG",
    },
    // Comes back as order.merchant_order_id in the webhook — our correlation key
    special_reference: order.orderNumber,
    redirection_url: `${clientUrl}/checkout/payment-result`,
  };

  if (serverUrl) {
    body.notification_url = `${serverUrl}/api/payments/paymob/webhook`;
  }

  const response = await fetch(`${getBaseUrl()}/v1/intention/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}`,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.client_secret) {
    throw new Error(
      data?.detail || data?.message || `Paymob intention request failed (${response.status})`
    );
  }

  return {
    intentionId: data.id,
    paymobOrderId: data.intention_order_id,
    clientSecret: data.client_secret,
    checkoutUrl: `${getBaseUrl()}/unifiedcheckout/?publicKey=${process.env.PAYMOB_PUBLIC_KEY}&clientSecret=${data.client_secret}`,
  };
};

export const verifyPaymobHmac = (obj, receivedHmac) => {
  if (!receivedHmac || typeof receivedHmac !== "string") return false;

  // Field order is mandated by Paymob's HMAC spec for the processed callback
  const values = [
    obj.amount_cents,
    obj.created_at,
    obj.currency,
    obj.error_occured,
    obj.has_parent_transaction,
    obj.id,
    obj.integration_id,
    obj.is_3d_secure,
    obj.is_auth,
    obj.is_capture,
    obj.is_refunded,
    obj.is_standalone_payment,
    obj.is_voided,
    obj.order?.id,
    obj.owner,
    obj.pending,
    obj.source_data?.pan,
    obj.source_data?.sub_type,
    obj.source_data?.type,
    obj.success,
  ];

  const concatenated = values
    .map((value) => (value === undefined || value === null ? "" : String(value)))
    .join("");

  const computed = crypto
    .createHmac("sha512", process.env.PAYMOB_HMAC_SECRET)
    .update(concatenated)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(receivedHmac));
  } catch {
    return false;
  }
};
