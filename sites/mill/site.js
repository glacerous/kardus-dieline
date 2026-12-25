export class AssistantMount {
  static GREETING = "Need E, B, or C flute rates, kerf specs, or a 500-box quote? Ask here.";

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      status.textContent = "Mill assistant ready.";
      const first = document.querySelector("#ns-msgs .ns-msg.bot");
      if (first) first.textContent = AssistantMount.GREETING;
      return booted.engine;
    } catch (error) {
      status.textContent = "Assistant unavailable; catalog table remains active.";
      console.error(error);
      return null;
    }
  }
}

AssistantMount.start();
