const STEEL_DENSITY = 7850;
const form = document.querySelector("#sheet-form");
const error = document.querySelector("#error");
const massOutput = document.querySelector("#mass");
const costOutput = document.querySelector("#cost");
const batchMassOutput = document.querySelector("#batch-mass");
const batchCostOutput = document.querySelector("#batch-cost");

const massFormat = new Intl.NumberFormat("ru-RU", {
    style: "unit",
    unit: "kilogram",
    maximumFractionDigits: 3,
});
const costFormat = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
});

function readDecimal(value) {
    const text = value.trim();
    if (!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)) return NaN;
    return Number(text.replace(",", "."));
}

function showError(message, field) {
    massOutput.textContent = "—";
    costOutput.textContent = "—";
    batchMassOutput.textContent = "—";
    batchCostOutput.textContent = "—";
    error.textContent = message;
    error.hidden = false;
    if (field) {
        field.setAttribute("aria-invalid", "true");
        field.focus();
    }
}

function updateResult() {
    const values = {};
    const fields = ["length", "width", "thickness", "price"];

    const quantityField = form.elements.namedItem("quantity");
    for (const name of [...fields, "quantity"]) form.elements.namedItem(name).removeAttribute("aria-invalid");

    for (const name of fields) {
        const field = form.elements.namedItem(name);
        const value = readDecimal(field.value);
        if (!Number.isFinite(value) || (name !== "price" && value <= 0)) {
            const message = name === "price"
                ? "Укажите цену за килограмм. Можно ввести 0."
                : "Длина, ширина и толщина должны быть больше нуля.";
            showError(message, field);
            return;
        }
        values[name] = value;
    }

    const quantityText = quantityField.value.trim();
    const quantity = Number(quantityText);
    if (!/^\d+$/.test(quantityText) || !Number.isSafeInteger(quantity) || quantity <= 0) {
        showError("Укажите количество листов целым числом больше нуля.", quantityField);
        return;
    }

    const mass = (values.length / 1000) * (values.width / 1000) * (values.thickness / 1000) * STEEL_DENSITY;
    const cost = mass * values.price;
    const batchMass = mass * quantity;
    const batchCost = cost * quantity;
    if (!Number.isFinite(batchMass) || !Number.isFinite(batchCost) || mass === 0) {
        showError("Проверьте введённые данные. Значения выходят за пределы расчёта.");
        return;
    }
    error.hidden = true;
    error.textContent = "";
    massOutput.textContent = massFormat.format(mass);
    costOutput.textContent = costFormat.format(cost);
    batchMassOutput.textContent = massFormat.format(batchMass);
    batchCostOutput.textContent = costFormat.format(batchCost);
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateResult();
});

updateResult();
