// Behaviour for Contact.astro (moved out of the component so the Astro and Next builds share it).
// Submits directly to darkskyy.px@gmail.com via FormSubmit AJAX endpoint.
const FORM_ENDPOINT = "https://formsubmit.co/ajax/darkskyy.px@gmail.com";
const LABEL = { idle: "Send Message", loading: "Sending…", success: "Thank you", error: "Something went wrong" } as const;
document.querySelectorAll<HTMLFormElement>("[data-contact-form]").forEach((form) => {
  const btn = form.querySelector<HTMLButtonElement>(".submit")!;
  const label = btn.querySelector<HTMLElement>("[data-label]")!;
  let state: keyof typeof LABEL = "idle";
  // Framer "Disabled" variant: dimmed until the required email field is valid.
  const idleClass = () => (form.checkValidity() ? "submit" : "submit is-disabled");
  const set = (s: keyof typeof LABEL) => {
    state = s;
    btn.className = s === "idle" ? idleClass() : `submit is-${s}`;
    btn.disabled = s === "loading";
    label.textContent = LABEL[s];
  };
  form.addEventListener("input", () => (state === "idle" || state === "error") && set("idle"));
  btn.className = idleClass();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state === "loading" || state === "success") return;
    set("loading");
    try {
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim() || "Portfolio Visitor";
      const email = String(data.get("email") || "").trim();
      const message = String(data.get("message") || "").trim();
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `New portfolio message from ${name}`,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      set("success");
      form.reset();
    } catch {
      set("error");
    }
  });
});

export {};
