export class AssistantMount {
  static GREETING = "Enter box dimensions in mm to check DIM-weight cliffs across USPS, UPS, DHL, JNE, and Pos ID.";

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      status.textContent = "Carrier assistant ready.";
      const first = document.querySelector("#ns-msgs .ns-msg.bot");
      if (first) first.textContent = AssistantMount.GREETING;
      return booted.engine;
    } catch (error) {
      status.textContent = "Assistant unavailable; tariff table remains active.";
      console.error(error);
      return null;
    }
  }
}

AssistantMount.start();
