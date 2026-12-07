const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const demoSecret = "YDWFYTFRGTA6FGTZJJ5DQBCMFNKEPFCN";

const secretOutput = document.getElementById("demo-secret");
const qrImage = document.getElementById("authenticator-qr");
const codeOutput = document.getElementById("live-code");
const secondsOutput = document.getElementById("seconds-left");
const progressBar = document.getElementById("time-progress");
const verifyForm = document.getElementById("verify-form");
const codeInput = document.getElementById("code-input");
const verifyResult = document.getElementById("verify-result");

let displayedTimeStep = -1;

// Set up the QR code with the same public test key as the Java demo.
secretOutput.textContent = demoSecret;

const authenticatorUri =
  `otpauth://totp/LoganAuth:Test?secret=${demoSecret}` +
  "&issuer=LoganAuth&algorithm=SHA1&digits=6&period=30";

const qrUrl = new URL("https://api.qrserver.com/v1/create-qr-code/");
qrUrl.searchParams.set("size", "240x240");
qrUrl.searchParams.set("data", authenticatorUri);
qrImage.src = qrUrl.toString();

// Convert the Base32 secret to bytes for the HMAC calculation.
function decodeBase32(text) {
  const bytes = [];
  let buffer = 0;
  let bitsInBuffer = 0;

  for (const character of text) {
    const value = alphabet.indexOf(character.toUpperCase());
    if (value < 0) continue;

    buffer = (buffer << 5) | value;
    bitsInBuffer += 5;

    if (bitsInBuffer >= 8) {
      bitsInBuffer -= 8;
      bytes.push((buffer >>> bitsInBuffer) & 255);
    }
  }

  return new Uint8Array(bytes);
}

// Make a six-digit TOTP code for one 30-second time window.
async function makeCode(secret, timeStep) {
  const key = await crypto.subtle.importKey(
    "raw",
    decodeBase32(secret),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );

  const counter = new Uint8Array(8);
  new DataView(counter.buffer).setBigUint64(0, BigInt(timeStep));

  const signature = await crypto.subtle.sign("HMAC", key, counter);
  const hash = new Uint8Array(signature);
  const offset = hash[hash.length - 1] & 15;

  const binary =
    ((hash[offset] & 127) << 24) |
    ((hash[offset + 1] & 255) << 16) |
    ((hash[offset + 2] & 255) << 8) |
    (hash[offset + 3] & 255);

  return String(binary % 1000000).padStart(6, "0");
}

function getTimeStep() {
  return Math.floor(Date.now() / 1000 / 30);
}

async function updateDemo() {
  const seconds = Math.floor(Date.now() / 1000);
  const secondsLeft = 30 - (seconds % 30);
  const timeStep = getTimeStep();

  secondsOutput.textContent = secondsLeft;
  progressBar.style.width = `${((30 - secondsLeft) / 30) * 100}%`;

  if (!window.crypto || !window.crypto.subtle) {
    codeOutput.textContent = "HTTPS REQUIRED";
    return;
  }

  if (timeStep !== displayedTimeStep) {
    displayedTimeStep = timeStep;
    codeOutput.textContent = await makeCode(demoSecret, timeStep);
  }
}

verifyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const enteredCode = codeInput.value.trim();

  if (!/^\d{6}$/.test(enteredCode)) {
    verifyResult.textContent = "Enter all six digits.";
    verifyResult.className = "verify-result error";
    return;
  }

  if (!window.crypto || !window.crypto.subtle) {
    verifyResult.textContent = "Open this demo over HTTPS to verify a code.";
    verifyResult.className = "verify-result error";
    return;
  }

  const expectedCode = await makeCode(demoSecret, getTimeStep());

  if (enteredCode === expectedCode) {
    verifyResult.textContent = "Correct. The code matches this time window.";
    verifyResult.className = "verify-result success";
  } else {
    verifyResult.textContent = "Not a match. Check the live code and try again.";
    verifyResult.className = "verify-result error";
  }
});

updateDemo();
window.setInterval(updateDemo, 250);
