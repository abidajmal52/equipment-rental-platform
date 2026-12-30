export function maskPhoneRecipient(recipient: string) {
  const digits = recipient.replace(/\D/g, "");
  return digits.length >= 10 && recipient.includes("+880")
    ? `+880 •••• ${digits.slice(-4)}`
    : recipient;
}
