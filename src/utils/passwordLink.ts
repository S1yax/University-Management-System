/** The token from a password email link like https://portal/#set-password=<64 hex characters>, or null. */
export function setPasswordToken(): string | null {
  const match = /^#set-password=([a-f0-9]{64})$/.exec(window.location.hash);
  return match ? match[1] : null;
}
