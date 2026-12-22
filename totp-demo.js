// Live browser demo matching my Java TOTP Authenticator (RFC 6238, SHA-1).
const base32Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const demoSecret = "YDWFYTFRGTA6FGTZJJ5DQBCMFNKEPFCN";
const hasCrypto = Boolean(window.crypto && window.crypto.subtle);

const qrImage = document.getElementById("authenticator-qr");
const codeOutput = document.getElementById("live-code");
const secondsOutput = document.getElementById("seconds-left");
const progressBar = document.getElementById("time-progress");
const verifyForm = document.getElementById("verify-form");
const codeInput = document.getElementById("code-input");
const verifyResult = document.getElementById("verify-result");
const copyKeyButton = document.getElementById("copy-key-button");

document.getElementById("demo-secret").textContent = demoSecret;

// Let users tap to copy the shared test key on mobile or desktop.
if (copyKeyButton) {
  copyKeyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(demoSecret);
      copyKeyButton.textContent = "COPIED!";
      copyKeyButton.classList.add("copied");
      setTimeout(() => {
        copyKeyButton.textContent = "COPY KEY";
        copyKeyButton.classList.remove("copied");
      }, 1600);
    } catch {
      copyKeyButton.textContent = "SELECT KEY ABOVE";
    }
  });
}

// Build the QR code image URL for Google Authenticator.
const otpAuthUri =
  `otpauth://totp/LoganAuth:Test?secret=${demoSecret}` +
  "&issuer=LoganAuth&algorithm=SHA1&digits=6&period=30";

const qrUrl = new URL("https://api.qrserver.com/v1/create-qr-code/");
qrUrl.searchParams.set("size", "240x240");
qrUrl.searchParams.set("data", otpAuthUri);
qrImage.src = qrUrl.toString();

let lastStep = -1;

// Convert Base32 text into raw bytes.
function decodeBase32(text) {
  const bytes = [];
  let bits = 0;
  let bitCount = 0;

  for (const char of text.toUpperCase()) {
    const value = base32Chars.indexOf(char);
    if (value < 0) continue;

    bits = (bits << 5) | value;
    bitCount += 5;

    if (bitCount >= 8) {
      bitCount -= 8;
      bytes.push((bits >>> bitCount) & 0xff);
    }
  }

  return new Uint8Array(bytes);
}

function getTimeStep() {
  return Math.floor(Date.now() / 1000 / 30);
}

async function generateCode(secret, step) {
  const key = await crypto.subtle.importKey(
    "raw",
    decodeBase32(secret),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );

  const counter = new Uint8Array(8);
  new DataView(counter.buffer).setBigUint64(0, BigInt(step));

  const hash = new Uint8Array(await crypto.subtle.sign("HMAC", key, counter));
  const offset = hash[hash.length - 1] & 0x0f;

  const binary =
    ((hash[offset] & 0x7f) << 24) |
    ((hash[offset + 1] & 0xff) << 16) |
    ((hash[offset + 2] & 0xff) << 8) |
    (hash[offset + 3] & 0xff);

  return String(binary % 1000000).padStart(6, "0");
}

function showResult(message, type) {
  verifyResult.textContent = message;
  verifyResult.className = `verify-result ${type}`;
}

async function updateDemo() {
  const secondsLeft = 30 - (Math.floor(Date.now() / 1000) % 30);
  const step = getTimeStep();

  secondsOutput.textContent = secondsLeft;
  progressBar.style.width = `${((30 - secondsLeft) / 30) * 100}%`;

  if (!hasCrypto) {
    codeOutput.textContent = "HTTPS REQUIRED";
    return;
  }

  if (step !== lastStep) {
    lastStep = step;
    codeOutput.textContent = await generateCode(demoSecret, step);
  }
}

verifyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const entered = codeInput.value.replace(/\D/g, "");
  codeInput.value = entered;

  if (!/^\d{6}$/.test(entered)) {
    showResult("Enter all six digits.", "error");
    return;
  }

  if (!hasCrypto) {
    showResult("Open this demo over HTTPS to verify a code.", "error");
    return;
  }

  const expected = await generateCode(demoSecret, getTimeStep());
  if (entered === expected) {
    showResult("Correct. The code matches this time window.", "success");
  } else {
    showResult("Not a match. Check the live code and try again.", "error");
  }
});

updateDemo();
setInterval(updateDemo, 250);
