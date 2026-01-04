import crypto from "crypto";

const CCAVENUE_TEST_MERCHANT_ID = "2872932";
const CCAVENUE_TEST_ACCESS_CODE = "AVVG03LA07CC76GVCC";
const CCAVENUE_TEST_WORKING_KEY = "D11EF9DC31AC7B4CCDE9A4E8F48E82E4";

export const ccavenueConfig = {
  merchantId: process.env.CCAVENUE_MERCHANT_ID || CCAVENUE_TEST_MERCHANT_ID,
  accessCode: process.env.CCAVENUE_ACCESS_CODE || CCAVENUE_TEST_ACCESS_CODE,
  workingKey: process.env.CCAVENUE_WORKING_KEY || CCAVENUE_TEST_WORKING_KEY,
  testMode: !process.env.CCAVENUE_MERCHANT_ID,
  redirectUrl: "",
  cancelUrl: "",
};

function getMd5Hash(key: string): Buffer {
  return crypto.createHash("md5").update(key).digest();
}

export function encrypt(plainText: string, workingKey: string): string {
  const m = getMd5Hash(workingKey);
  const iv = Buffer.from([
    0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b,
    0x0c, 0x0d, 0x0e, 0x0f,
  ]);
  const cipher = crypto.createCipheriv("aes-128-cbc", m, iv);
  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

export function decrypt(encText: string, workingKey: string): string {
  const m = getMd5Hash(workingKey);
  const iv = Buffer.from([
    0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b,
    0x0c, 0x0d, 0x0e, 0x0f,
  ]);
  const decipher = crypto.createDecipheriv("aes-128-cbc", m, iv);
  let decrypted = decipher.update(encText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export interface CCAvenueBillingInfo {
  orderId: string;
  amount: string;
  currency?: string;
  billingName: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress?: string;
  billingCity?: string;
  billingState?: string;
  billingZip?: string;
  billingCountry?: string;
  redirectUrl: string;
  cancelUrl: string;
}

export function generateEncryptedRequest(billing: CCAvenueBillingInfo): string {
  const params = [
    `merchant_id=${ccavenueConfig.merchantId}`,
    `order_id=${billing.orderId}`,
    `currency=${billing.currency || "INR"}`,
    `amount=${billing.amount}`,
    `redirect_url=${billing.redirectUrl}`,
    `cancel_url=${billing.cancelUrl}`,
    `billing_name=${billing.billingName}`,
    `billing_email=${billing.billingEmail}`,
    `billing_tel=${billing.billingPhone}`,
    billing.billingAddress ? `billing_address=${billing.billingAddress}` : "",
    billing.billingCity ? `billing_city=${billing.billingCity}` : "",
    billing.billingState ? `billing_state=${billing.billingState}` : "",
    billing.billingZip ? `billing_zip=${billing.billingZip}` : "",
    `billing_country=${billing.billingCountry || "India"}`,
    `language=EN`,
  ]
    .filter(Boolean)
    .join("&");

  return encrypt(params, ccavenueConfig.workingKey);
}

export interface CCavenueResponse {
  order_id: string;
  tracking_id: string;
  bank_ref_no: string;
  order_status: string;
  failure_message?: string;
  payment_mode?: string;
  card_name?: string;
  status_code?: string;
  status_message?: string;
  currency: string;
  amount: string;
  billing_name?: string;
  billing_email?: string;
  billing_tel?: string;
  [key: string]: string | undefined;
}

export function parseDecryptedResponse(decryptedText: string): CCavenueResponse {
  const params: Record<string, string> = {};
  const pairs = decryptedText.split("&");
  for (const pair of pairs) {
    const [key, value] = pair.split("=");
    if (key) {
      params[key] = value || "";
    }
  }
  return params as unknown as CCavenueResponse;
}

export function getPaymentGatewayUrl(): string {
  return ccavenueConfig.testMode
    ? "https://test.ccavenue.com/transaction/transaction.do?command=initiateTransaction"
    : "https://secure.ccavenue.com/transaction/transaction.do?command=initiateTransaction";
}
