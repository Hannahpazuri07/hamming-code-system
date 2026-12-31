
let originalCode = "";
let receivedCode = "";
let correctedCode = "";
let errorPositionDetected = 0;

const bitNames = ["P1", "P2", "D1", "P4", "D2", "D3", "D4"];

function displayBits(code, errorBit = 0, correctedBit = 0) {
    const display = document.getElementById("bitDisplay");

    display.innerHTML = "";

    if (!code) {
        display.textContent = "Your 7-bit code will appear here.";
        return;
    }

    code.split("").forEach((bit, index) => {
        const position = index + 1;

        const box = document.createElement("div");
        box.classList.add("bit-box");

        if ([1, 2, 4].includes(position)) {
            box.classList.add("parity-bit");
        } else {
            box.classList.add("data-bit");
        }

        if (position === errorBit) {
            box.classList.remove("parity-bit", "data-bit");
            box.classList.add("error-bit");
        }

        if (position === correctedBit) {
            box.classList.remove("parity-bit", "data-bit", "error-bit");
            box.classList.add("corrected-bit");
        }

        const value = document.createElement("strong");
        value.textContent = bit;

        const label = document.createElement("span");
        label.textContent = "Bit " + position + " (" + bitNames[index] + ")";

        box.appendChild(value);
        box.appendChild(label);

        display.appendChild(box);
    });
}

function generateCode() {
    const input = document.getElementById("dataInput").value;

    if (!/^[01]{4}$/.test(input)) {
        alert("Please enter exactly 4 binary digits (0 or 1).");
        return;
    }

    const data = input.split("").map(Number);

    const bits = [0, 0, data[0], 0, data[1], data[2], data[3]];

    // Calculate even parity bits
    bits[0] = bits[2] ^ bits[4] ^ bits[6];
    bits[1] = bits[2] ^ bits[5] ^ bits[6];
    bits[3] = bits[4] ^ bits[5] ^ bits[6];

    originalCode = bits.join("");
    receivedCode = "";
    correctedCode = "";
    errorPositionDetected = 0;

    displayBits(originalCode);

    document.getElementById("encodedResult").textContent =
        "Generated Hamming Code: " + originalCode;

    document.getElementById("errorResult").textContent =
        "Received Code: No error simulated yet.";

    document.getElementById("syndromeResult").textContent =
        "Syndrome: -";

    document.getElementById("correctionResult").textContent =
        "Correction Result: -";
}

function simulateError() {
    if (originalCode === "") {
        alert("Please generate a Hamming Code first.");
        return;
    }

    const position = Number(
        document.getElementById("errorPosition").value
    );

    let bits = originalCode.split("").map(Number);

    bits[position - 1] = bits[position - 1] ^ 1;

    receivedCode = bits.join("");
    correctedCode = "";
    errorPositionDetected = 0;

    displayBits(receivedCode, position);

    document.getElementById("errorResult").textContent =
        "Received Code with Error: " + receivedCode +
        " (Bit " + position + " changed)";

    document.getElementById("syndromeResult").textContent =
        "Syndrome: Not calculated yet.";

    document.getElementById("correctionResult").textContent =
        "Correction Result: Pending.";
}

function correctError() {
    if (receivedCode === "") {
        alert("Please simulate an error first.");
        return;
    }

    const bits = receivedCode.split("").map(Number);

    const s1 = bits[0] ^ bits[2] ^ bits[4] ^ bits[6];
    const s2 = bits[1] ^ bits[2] ^ bits[5] ^ bits[6];
    const s4 = bits[3] ^ bits[4] ^ bits[5] ^ bits[6];

    const errorPosition = s1 + (s2 * 2) + (s4 * 4);

    errorPositionDetected = errorPosition;

    if (errorPosition > 0 && errorPosition <= 7) {
        bits[errorPosition - 1] ^= 1;
    }

    correctedCode = bits.join("");

    displayBits(
        correctedCode,
        0,
        errorPosition
    );

    document.getElementById("syndromeResult").textContent =
        "Syndrome: " + s4 + s2 + s1 +
        " | Error Position: " +
        (errorPosition === 0 ? "No error" : errorPosition);

    document.getElementById("correctionResult").textContent =
        "Corrected Code: " + correctedCode +
        " | " +
        (correctedCode === originalCode
            ? "Successfully corrected!"
            : "Correction does not match original code.");
}
