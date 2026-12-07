const buttons = document.querySelectorAll("[data-panel]");
for (const button of buttons) {
  button.addEventListener("click", () => {
    for (const option of buttons) {
      const selected = option === button;
      const panel = document.getElementById(option.dataset.panel);
      panel.hidden = !selected;
      option.setAttribute("aria-expanded", String(selected));
      if (selected) panel.querySelector("h3").focus();
    }
  });
}

for (const form of document.querySelectorAll("form")) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = form.querySelector("[role=status]");
    const button = form.querySelector("button");
    const { url, publishableKey } = window.outreachConfig;
    if (!url || !publishableKey) {
      status.textContent = "Online signup is coming soon. Please check back.";
      return;
    }

    button.disabled = true;
    status.textContent = "Sending…";
    const fields = Object.fromEntries(new FormData(form));
    fields.consent = form.elements.consent.checked;
    if (form.id === "donate") fields.amount = Number(fields.amount);

    try {
      const response = await fetch(new URL("/rest/v1/rpc/submit_christmas_response", url), {
        method: "POST",
        headers: { apikey: publishableKey, "Content-Type": "application/json" },
        body: JSON.stringify({ response_type: form.id, fields })
      });
      if (!response.ok) throw new Error("Submission failed");
      const result = await response.json();
      form.reset();
      if (form.id === "volunteer") {
        status.textContent = "Your signup is saved. Opening WhatsApp…";
        const link = form.querySelector(".group-link");
        link.href = result.group_url;
        link.hidden = false;
        location.assign(link.href);
      } else {
        status.textContent = "Thank you for pledging. We’ll email your payment details when they’re ready.";
      }
    } catch {
      status.textContent = "We couldn’t confirm your submission. Please try again.";
    } finally {
      button.disabled = false;
    }
  });
}
