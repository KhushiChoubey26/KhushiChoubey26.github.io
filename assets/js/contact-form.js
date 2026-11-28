document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("[data-form]");
  const formBtn = document.querySelector("[data-form-btn]");
  const formStatus = document.querySelector(".form-status-container");
  const formInputs = document.querySelectorAll("[data-form-input]");

  if (!form || !formBtn || !formStatus) return;

  const ENDPOINT = "https://formsubmit.co/ajax/choubeykhushi029@gmail.com";

  const setStatus = (type, message) => {
    formStatus.innerHTML = `<div class="form-status ${type}">${message}</div>`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let valid = true;
    formInputs.forEach((input) => {
      if (!input.value.trim()) valid = false;
    });

    if (!valid) {
      setStatus("error", "Please fill in all fields.");
      return;
    }

    const name = form.querySelector('input[name="name"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const message = form.querySelector('textarea[name="message"]').value.trim();
    const label = formBtn.querySelector("span");

    formBtn.disabled = true;
    if (label) label.textContent = "Sending…";
    setStatus("sending", "Transmitting message to inbox…");

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio inquiry from ${name}`,
          _template: "table",
          _captcha: "false",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Send failed");
      }

      setStatus(
        "success",
        "Message sent. I’ll get back to you soon. (First-time setup: check your inbox once to confirm FormSubmit.)"
      );
      form.reset();
    } catch (err) {
      setStatus(
        "error",
        "Couldn’t send right now. Email choubeykhushi029@gmail.com directly."
      );
    } finally {
      formBtn.disabled = false;
      if (label) label.textContent = "Send message";
    }
  });
});
