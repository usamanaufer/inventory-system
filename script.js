const form = document.getElementById("order-form");
const output = document.getElementById("message-output");
const copyButton = document.getElementById("copy-button");
const statusText = document.getElementById("status-text");

// Helper to format numbers with commas
function formatCurrency(value) {
  if (!value) return "0";
  const num = parseFloat(value.toString().replace(/,/g, ""));
  if (isNaN(num)) return "0";
  return new Intl.NumberFormat("en-LK").format(num);
}

// Get raw numeric value from input
function getNumericValue(inputName) {
  const value = form.elements[inputName].value.replace(/,/g, "");
  return parseFloat(value) || 0;
}

function updateCalculations() {
  const price = getNumericValue("price");
  const delivery = getNumericValue("deliveryCharge");
  const advance = getNumericValue("advancePayment");
  
  const balance = (price + delivery) - advance;
  
  // Update the balance payment field
  form.elements["balancePayment"].value = balance > 0 ? balance : 0;
  
  // Trigger message update
  updateMessage();
}

function updateMessage() {
  const formData = new FormData(form);
  const values = {
    orderNumber: (formData.get("orderNumber") || "").toString().trim(),
    itemName: (formData.get("itemName") || "").toString().trim(),
    size: (formData.get("size") || "").toString().trim(),
    customerName: (formData.get("customerName") || "").toString().trim(),
    address: (formData.get("address") || "").toString().trim(),
    contact1: (formData.get("contact1") || "").toString().trim(),
    contact2: (formData.get("contact2") || "").toString().trim(),
    price: formatCurrency(formData.get("price")),
    deliveryCharge: formatCurrency(formData.get("deliveryCharge")),
    advancePayment: formatCurrency(formData.get("advancePayment")),
    balancePayment: formatCurrency(form.elements["balancePayment"].value),
  };

  output.value = buildMessage(values);
  if (output.value.trim() && statusText.textContent !== "Message copied to clipboard.") {
    statusText.textContent = "Live preview updated.";
  }
}

function buildMessage(values) {
  // Only build if we have some basic info
  if (!values.customerName && !values.itemName && !values.orderNumber) {
    return "";
  }

  return `📦 Order Confirmed Successfully

Thank you for your order! Please find your confirmed details below 👇

Order No: #${values.orderNumber || "____"}
🖤 Item: ${values.itemName || "____"}
Size - ${values.size || "____"}

👤 Name: ${values.customerName || "____"}
🏠 Address with District: ${values.address || "____"}
📞 Contact Numbers: ${values.contact1 || "____"}${values.contact2 ? " / " + values.contact2 : ""}

💰 Price: Rs. ${values.price}
🚚 Delivery: Rs. ${values.deliveryCharge}
💵 Advance Payment: Rs. ${values.advancePayment}
💳 Balance Payment: Rs. ${values.balancePayment}

✅ Agent has been informed.

💳 You can do the balance payment once your order arrives in Sri Lanka.
We will keep you updated on the shipment and delivery status.

Thank you for choosing us ✨💖`;
}

// Event Listeners
form.addEventListener("input", (e) => {
  const name = e.target.name;
  if (["price", "deliveryCharge", "advancePayment"].includes(name)) {
    updateCalculations();
  } else {
    updateMessage();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateCalculations();
  statusText.textContent = "Message generated successfully!";
});

copyButton.addEventListener("click", async () => {
  if (!output.value.trim()) {
    statusText.textContent = "Generate a message before copying.";
    output.focus();
    return;
  }

  try {
    await navigator.clipboard.writeText(output.value);
    const originalText = statusText.textContent;
    statusText.textContent = "Message copied to clipboard! ✅";
    setTimeout(() => {
      statusText.textContent = "Live preview updated.";
    }, 2000);
  } catch (error) {
    output.focus();
    output.select();
    statusText.textContent = "Clipboard access blocked. Please copy manually.";
  }
});

form.addEventListener("reset", () => {
  setTimeout(() => {
    output.value = "";
    statusText.textContent = "Form cleared.";
  }, 0);
});
