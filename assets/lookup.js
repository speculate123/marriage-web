(() => {
  const openBtn = document.getElementById("rsvp-lookup-open");
  const dialog = document.getElementById("rsvp-lookup-dialog");
  const form = document.getElementById("rsvp-lookup-form");
  const phoneInput = document.getElementById("rsvp-lookup-phone");
  const status = document.getElementById("rsvp-lookup-status");
  const queryBtn = document.getElementById("rsvp-lookup-submit");
  const closeBtn = document.getElementById("rsvp-lookup-close");
  if (!openBtn || !dialog || !form || !phoneInput || !status || !queryBtn || !closeBtn) return;

  const config = window.RSVP_CONFIG || {};
  const supabaseUrl = (config.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const supabaseAnonKey = (config.SUPABASE_ANON_KEY || "").trim();
  let activeRequest = null;

  function setStatus(message, state = "") {
    status.textContent = message;
    status.dataset.state = state;
  }

  function setBusy(busy) {
    queryBtn.disabled = busy;
    phoneInput.disabled = busy;
    queryBtn.textContent = busy ? "查詢中…" : "查詢";
    form.setAttribute("aria-busy", String(busy));
  }

  function resetDialog() {
    const request = activeRequest;
    activeRequest = null;
    if (request) request.abort();
    setBusy(false);
    form.reset();
    phoneInput.removeAttribute("aria-invalid");
    setStatus("");
    openBtn.focus({ preventScroll: true });
  }

  openBtn.addEventListener("click", () => {
    if (dialog.open) return;
    phoneInput.value = document.querySelector('input[name="phone"]')?.value || "";
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    phoneInput.focus();
  });

  closeBtn.addEventListener("click", () => {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      resetDialog();
    }
  });

  dialog.addEventListener("close", resetDialog);
  phoneInput.addEventListener("input", () => {
    phoneInput.removeAttribute("aria-invalid");
    setStatus("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (activeRequest) return;

    const phone = phoneInput.value.normalize("NFKC").replace(/[\s()-]/g, "");
    if (!/^09\d{8}$/.test(phone)) {
      phoneInput.setAttribute("aria-invalid", "true");
      setStatus("請輸入 09 開頭的 10 碼手機號碼。", "error");
      phoneInput.focus();
      return;
    }

    if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("YOUR-PROJECT-ID")) {
      setStatus("查詢暫時無法使用，請稍後再試。", "error");
      return;
    }

    const request = new AbortController();
    activeRequest = request;
    const timeout = window.setTimeout(() => request.abort(), 10000);
    setBusy(true);
    setStatus("正在查詢，請稍候…");

    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/rsvp_phone_exists`, {
        method: "POST",
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone_input: phone }),
        signal: request.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const found = await response.json();
      if (typeof found !== "boolean") throw new Error("Unexpected lookup response");
      if (activeRequest !== request || !dialog.open) return;

      setStatus(
        found
          ? "有找到填寫紀錄了，謝謝你的回覆 ❤️"
          : "目前沒有找到這個號碼的紀錄。\n請確認是填表時留下的手機號碼，再試一次。",
        found ? "ok" : "",
      );
    } catch (error) {
      if (activeRequest === request && dialog.open) {
        setStatus("查詢暫時無法完成，請稍後再試。", "error");
      }
    } finally {
      window.clearTimeout(timeout);
      if (activeRequest === request) {
        activeRequest = null;
        setBusy(false);
      }
    }
  });
})();
