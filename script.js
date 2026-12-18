
const mainContent = document.querySelector("main");
const dashboardHTML = mainContent.innerHTML;

const MAX_VALUE = 4294967295;

// =====================================
// SHOW TOOLS
// =====================================

function showTool(tool) {
    const tools = {
        converter: {
            title: "Binary Converter",
            description: "Convert decimal numbers into binary."
        },
        operations: {
            title: "Bitwise Operations",
            description: "Perform AND, OR, XOR and NOT."
        },
        counter: {
            title: "Set Bit Counter",
            description: "Count the number of set bits."
        },
        inspector: {
            title: "Bit Inspector",
            description: "Inspect individual bit positions."
        },
        shift: {
            title: "Shift Operations",
            description: "Perform left and right shifts."
        }
    };

    const selected = tools[tool];
    if (!selected) return;

    let interfaceHTML = "";

    if (tool === "converter") {
        interfaceHTML = `
            <div class="tool-screen">
                <h2>Enter Number</h2>
                <input type="number" id="numberInput"
                    placeholder="Enter decimal number"
                    min="0" max="${MAX_VALUE}">

                <button class="action-button"
                    onclick="convertBinary()">CONVERT</button>

                <div id="resultBox" class="result-box">
                    <p>Your result will appear here.</p>
                </div>
            </div>`;
    }

    else if (tool === "operations") {
        interfaceHTML = `
            <div class="tool-screen">
                <h2>Enter Numbers</h2>

                <input type="number" id="numA"
                    placeholder="Enter Number A"
                    min="0" max="${MAX_VALUE}">

                <input type="number" id="numB"
                    placeholder="Enter Number B"
                    min="0" max="${MAX_VALUE}">

                <h2>Select Operation</h2>

                <select id="operation">
                    <option value="and">AND (&)</option>
                    <option value="or">OR (|)</option>
                    <option value="xor">XOR (^)</option>
                    <option value="not">NOT (~) - Number A</option>
                </select>

                <button class="action-button"
                    onclick="performOperation()">CALCULATE</button>

                <div id="operationResult" class="result-box">
                    <p>Your result will appear here.</p>
                </div>
            </div>`;
    }

    else if (tool === "counter") {
        interfaceHTML = `
            <div class="tool-screen">
                <h2>Enter Number</h2>

                <input type="number" id="counterInput"
                    placeholder="Enter decimal number"
                    min="0" max="${MAX_VALUE}">

                <button class="action-button"
                    onclick="countSetBits()">COUNT SET BITS</button>

                <div id="counterResult" class="result-box">
                    <p>Your result will appear here.</p>
                </div>
            </div>`;
    }

    else if (tool === "inspector") {
        interfaceHTML = `
            <div class="tool-screen">
                <h2>Enter Number</h2>

                <input type="number" id="inspectNumber"
                    placeholder="Enter decimal number"
                    min="0" max="${MAX_VALUE}">

                <h2>Bit Position (0-31)</h2>

                <input type="number" id="bitPosition"
                    placeholder="Enter bit position"
                    min="0" max="31">

                <button class="action-button"
                    onclick="inspectBit()">INSPECT BIT</button>

                <div id="inspectResult" class="result-box">
                    <p>Your result will appear here.</p>
                </div>
            </div>`;
    }

    else if (tool === "shift") {
        interfaceHTML = `
            <div class="tool-screen">
                <h2>Enter Number</h2>

                <input type="number" id="shiftNumber"
                    placeholder="Enter decimal number"
                    min="0" max="${MAX_VALUE}">

                <h2>Shift Positions (0-31)</h2>

                <input type="number" id="shiftPosition"
                    placeholder="Enter shift amount"
                    min="0" max="31">

                <h2>Select Shift</h2>

                <select id="shiftType">
                    <option value="left">Left Shift (<<)</option>
                    <option value="right">Right Shift (>>)</option>
                </select>

                <button class="action-button"
                    onclick="performShift()">SHIFT</button>

                <div id="shiftResult" class="result-box">
                    <p>Your result will appear here.</p>
                </div>
            </div>`;
    }

    mainContent.innerHTML = `
        <button onclick="goHome()" class="back-button">
            <span>←</span>
            BACK TO DASHBOARD
            <span class="menu-label">| MAIN MENU</span>
        </button>

        <section class="welcome">
            <p class="tag">ANALYSIS TOOL</p>
            <h1>${selected.title}</h1>
            <p>${selected.description}</p>
        </section>

        ${interfaceHTML}
    `;
}

// =====================================
// RETURN TO DASHBOARD
// =====================================

function goHome() {
    mainContent.innerHTML = dashboardHTML;
}

// =====================================
// VALIDATION
// =====================================

function validNumber(raw, value) {
    return raw.trim() !== "" &&
        Number.isInteger(value) &&
        value >= 0 &&
        value <= MAX_VALUE;
}

// =====================================
// BINARY DISPLAY
// =====================================

function binaryOutput(value) {
    const binary = (value >>> 0)
        .toString(2)
        .padStart(32, "0");

    return binary.match(/.{4}/g).join(" ");
}

// =====================================
// C BACKEND CONNECTION
// =====================================

async function calculateWithC(args) {
    const response = await fetch(
        "https://bitwise-scanner.onrender.com//calculate",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ args: args })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Calculation failed");
    }

    return Number(data.result);
}

// =====================================
// 1. BINARY CONVERTER
// =====================================


async function convertBinary() {
    const input = document.getElementById("numberInput");
    const resultBox = document.getElementById("resultBox");

    const value = Number(input.value);

    if (!validNumber(input.value, value)) {
        resultBox.innerHTML =
            "<p>Enter a valid unsigned 32-bit number.</p>";
        return;
    }

    resultBox.innerHTML = "<p>Calculating...</p>";

    try {
        const result = await calculateWithC([1, value]);

        resultBox.innerHTML = `
            <h3>Decimal Result</h3>
            <p>${result}</p>

            <h3>Binary Result (32-bit)</h3>
            <p class="binary-output">${binaryOutput(result)}</p>
        `;
    } catch (error) {
        console.error(error);

        resultBox.innerHTML =
            "<p>Could not connect to C backend. Check Termux.</p>";
    }
}


// =====================================
// 2. BITWISE OPERATIONS - C BACKEND
// =====================================

async function performOperation() {
    const aInput = document.getElementById("numA");
    const bInput = document.getElementById("numB");

    const operation =
        document.getElementById("operation").value;

    const resultBox =
        document.getElementById("operationResult");

    const a = Number(aInput.value);
    const b = Number(bInput.value);

    if (!validNumber(aInput.value, a)) {
        resultBox.innerHTML =
            "<p>Enter a valid Number A.</p>";
        return;
    }

    if (operation !== "not" &&
        !validNumber(bInput.value, b)) {
        resultBox.innerHTML =
            "<p>Enter a valid Number B.</p>";
        return;
    }

    let opCode;
    let name;

    switch (operation) {
        case "and":
            opCode = 1;
            name = "AND";
            break;

        case "or":
            opCode = 2;
            name = "OR";
            break;

        case "xor":
            opCode = 3;
            name = "XOR";
            break;

        case "not":
            opCode = 4;
            name = "NOT";
            break;

        default:
            return;
    }

    resultBox.innerHTML = "<p>Calculating...</p>";

    try {
        const result = await calculateWithC([2, a, b, opCode]);

        resultBox.innerHTML = `
            <h3>Operation: ${name}</h3>

            <h3>Decimal Result</h3>
            <p>${result}</p>

            <h3>Binary Result (32-bit)</h3>
            <p class="binary-output">${binaryOutput(result)}</p>
        `;
    }

    catch (error) {
        console.error(error);

        resultBox.innerHTML =
            "<p>Could not connect to C backend. Check your Termux server.</p>";
    }
}

// =====================================
// 3. SET BIT COUNTER
// =====================================


async function countSetBits() {
    const input = document.getElementById("counterInput");
    const resultBox = document.getElementById("counterResult");

    const value = Number(input.value);

    if (!validNumber(input.value, value)) {
        resultBox.innerHTML =
            "<p>Enter a valid unsigned 32-bit number.</p>";
        return;
    }

    resultBox.innerHTML = "<p>Calculating...</p>";

    try {
        const result = await calculateWithC([3, value]);

        resultBox.innerHTML = `
            <h3>Binary Representation</h3>
            <p class="binary-output">${binaryOutput(value)}</p>

            <h3>Number of Set Bits</h3>
            <p>${result}</p>
        `;
    } catch (error) {
        console.error(error);
        resultBox.innerHTML =
            "<p>Could not connect to C backend. Check Termux.</p>";
    }
}


// =====================================
// 4. BIT INSPECTOR
// =====================================


async function inspectBit() {
    const numberInput =
        document.getElementById("inspectNumber");

    const positionInput =
        document.getElementById("bitPosition");

    const resultBox =
        document.getElementById("inspectResult");

    const value = Number(numberInput.value);
    const position = Number(positionInput.value);

    if (!validNumber(numberInput.value, value)) {
        resultBox.innerHTML =
            "<p>Enter a valid unsigned 32-bit number.</p>";
        return;
    }

    if (positionInput.value.trim() === "" ||
        !Number.isInteger(position) ||
        position < 0 || position > 31) {
        resultBox.innerHTML =
            "<p>Enter a bit position from 0 to 31.</p>";
        return;
    }

    resultBox.innerHTML = "<p>Calculating...</p>";

    try {
        const bit = await calculateWithC([4, value, position]);

        resultBox.innerHTML = `
            <h3>Binary Representation</h3>
            <p class="binary-output">${binaryOutput(value)}</p>

            <h3>Bit Position: ${position}</h3>
            <h3>Bit Value: ${bit}</h3>

            <p>
                ${bit === 1 ? "This bit is SET." : "This bit is NOT SET."}
            </p>
        `;
    } catch (error) {
        console.error(error);
        resultBox.innerHTML =
            "<p>Could not connect to C backend. Check Termux.</p>";
    }
}


// =====================================
// 5. SHIFT OPERATIONS
// =====================================


async function performShift() {
    const numberInput =
        document.getElementById("shiftNumber");

    const positionInput =
        document.getElementById("shiftPosition");

    const shiftType =
        document.getElementById("shiftType").value;

    const resultBox =
        document.getElementById("shiftResult");

    const value = Number(numberInput.value);
    const position = Number(positionInput.value);

    if (!validNumber(numberInput.value, value)) {
        resultBox.innerHTML =
            "<p>Enter a valid unsigned 32-bit number.</p>";
        return;
    }

    if (positionInput.value.trim() === "" ||
        !Number.isInteger(position) ||
        position < 0 || position > 31) {
        resultBox.innerHTML =
            "<p>Enter a shift amount from 0 to 31.</p>";
        return;
    }

    const direction = shiftType === "left" ? 1 : 0;
    const name = shiftType === "left"
        ? "LEFT SHIFT"
        : "RIGHT SHIFT";

    resultBox.innerHTML = "<p>Calculating...</p>";

    try {
        const result = await calculateWithC(
            [5, value, position, direction]
        );

        resultBox.innerHTML = `
            <h3>${name}</h3>

            <h3>Decimal Result</h3>
            <p>${result}</p>

            <h3>Binary Result (32-bit)</h3>
            <p class="binary-output">${binaryOutput(result)}</p>
        `;
    } catch (error) {
        console.error(error);
        resultBox.innerHTML =
            "<p>Could not connect to C backend. Check Termux.</p>";
    }
}



