const apiBase = "http://localhost:3000/api";
// If server serves frontend, this works. Otherwise adjust to http://localhost:3000/api

const form = document.getElementById("emailForm");
const previewBtn = document.getElementById("previewBtn");
const previewModal = document.getElementById("previewModal");
const previewText = document.getElementById("previewText");
const closePreview = document.getElementById("closePreview");
const sendFromPreview = document.getElementById("sendFromPreview");
const msg = document.getElementById("msg");

function getFormData() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const position = document.getElementById("position").value.trim();
  const status = document.querySelector('input[name="status"]:checked').value;
  return { name, email, position, status };
}

function buildPreviewText({ name, position, status }) {
  if (status === "selected") {
    return `Dear ${name},\n\nWe are pleased to inform you that you have been selected for the position of ${position}.\n\nPlease reply to this email to confirm your acceptance.\n\nBest regards,\nHR Team`;
  } else {
    return `Dear ${name},\n\nThank you for applying for the position of ${position}.\n\nWe regret to inform you that we have decided to move forward with other candidates.\n\nBest regards,\nHR Team`;
  }
}

previewBtn.addEventListener("click", () => {
  const data = getFormData();
  const missing = !data.name || !data.email || !data.position;
  if (missing) {
    msg.textContent = "Please fill all fields to preview.";
    return;
  }
  previewText.textContent = buildPreviewText(data);
  previewModal.classList.remove("hidden");
});

closePreview.addEventListener("click", () =>
  previewModal.classList.add("hidden")
);

sendFromPreview.addEventListener("click", async () => {
  previewModal.classList.add("hidden");
  await sendEmail();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  await sendEmail();
});

async function sendEmail() {
  msg.textContent = "";
  const data = getFormData();
  if (!data.name || !data.email || !data.position) {
    msg.textContent = "All fields are required.";
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    msg.textContent = "Enter a valid email address.";
    return;
  }

  try {
    msg.textContent = "Sending...";
    const res = await fetch(`${apiBase}/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      msg.textContent = "Email sent successfully.";
      form.reset();
    } else {
      msg.textContent = json.message || "Failed to send email.";
      console.error(json);
    }
  } catch (err) {
    msg.textContent = "Error sending email. Check server logs or network.";
    console.error(err);
  }
}
