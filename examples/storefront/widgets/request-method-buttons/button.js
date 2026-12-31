(() => {
  const bound = new WeakSet();
  const lifecycle = globalThis.ApiEaseWidgetLifecycle ??= {};
  const previousInitialize = lifecycle.initializeWidget;

  lifecycle.initializeWidget = function (placement) {
    previousInitialize?.call(this, placement);
    const button = placement.element.querySelector("[data-ta9-run]");
    const output = placement.element.querySelector("[data-ta9-result]");
    if (!button || !output || bound.has(button)) return;
    bound.add(button);

    let blocked = false;
    button.addEventListener("click", async () => {
      if (blocked) return;
      blocked = true;
      button.disabled = true;
      output.textContent = "Running…";
      const recovery = "Check the request logs and confirm the outcome before running again.";
      try {
        const parameters = button.dataset.ta9Body
          ? {bodyEmbedded: JSON.parse(button.dataset.ta9Body)}
          : {};
        const result = await globalThis.apiease.runRequest(button.dataset.ta9Run, parameters);
        if (result.status === 599) {
          output.textContent = `Result unconfirmed. ${recovery}`;
        } else if (result.status >= 200 && result.status < 300) {
          output.textContent = result.status === 204 || result.data == null || result.data === ""
            ? `Completed (${result.status}).` : JSON.stringify(result.data);
        } else {
          output.textContent = `Request returned ${result.status}. ${recovery}`;
        }
      } catch (error) {
        const status = error?.status;
        if ([400, 403, 405].includes(status)) {
          output.textContent = `Could not start (${status}). Check the request setup.`;
          button.disabled = false;
          blocked = false;
          return;
        }
        output.textContent = `Result unconfirmed. ${recovery}`;
      }
    });
  };
})();
