import crypto from "crypto";
import QRCode from "qrcode";

export function generateQrToken(tableNumber: number): string {
  const random = crypto.randomBytes(6).toString("hex");
  return `ds-t${tableNumber}-${random}`;
}

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 320,
    margin: 2,
    color: {
      dark: "#1F2937",
      light: "#FFFFFF",
    },
  });
}
