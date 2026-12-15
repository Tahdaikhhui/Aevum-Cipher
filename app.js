// src/app.js
var MAX = 32 * 1024 * 1024;
var worker = null;
var sequence = 0;
function invoke(operation, ...args) {
  if (!worker) worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const active = worker;
    const cleanup = () => {
      active.removeEventListener("message", onMessage);
      active.removeEventListener("error", onError);
    };
    const onMessage = (e) => {
      if (e.data.id !== id) return;
      cleanup();
      if (e.data.ok) resolve(e.data.value);
      else reject(Error(e.data.error));
    };
    const onError = () => {
      cleanup();
      active.terminate();
      worker = null;
      reject(Error("Local cryptographic worker failed"));
    };
    active.addEventListener("message", onMessage);
    active.addEventListener("error", onError);
    try {
      active.postMessage({ id, operation, args }, operation === "seal" ? [args[0].buffer] : []);
    } catch (e) {
      cleanup();
      reject(e);
    }
  });
}
var createIdentity = (...args) => invoke("createIdentity", ...args);
var seal = (...args) => invoke("seal", ...args);
var openEnvelope = (...args) => invoke("openEnvelope", ...args);
var fingerprint = (...args) => invoke("fingerprint", ...args);
var $ = (id) => document.getElementById(id);
var status = $("status");
var identity;
var encrypted;
var recovered;
var busy = false;
var verified = null;
var selectedPublic = null;
var controls = () => [...document.querySelectorAll("button,input,textarea,select")];
var set = (s) => status.textContent = s;
function download(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
var save = (x, n) => download(JSON.stringify(x), n);
async function read(id, max) {
  const f = $(id).files[0];
  if (!f || f.size > max) throw Error("Select a valid file within size limit");
  return JSON.parse(await f.text());
}
function run(id, fn) {
  $(id).onclick = async () => {
    if (busy) return;
    busy = true;
    controls().forEach((b) => b.disabled = true);
    set("Working locally\u2026");
    try {
      await fn();
    } catch (e) {
      set(e instanceof Error ? e.message : "Operation failed");
    } finally {
      busy = false;
      controls().forEach((b) => b.disabled = false);
    }
  };
}
function navigate(id) {
  document.querySelectorAll("section").forEach((p) => p.hidden = p.id !== id);
  document.querySelectorAll("[data-panel]").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.panel === id)));
  const label = document.querySelector("[data-panel=" + id + "] span:nth-child(2)");
  if (label) $("workspace-title").textContent = "AEVUM / " + label.firstChild.textContent.trim().toUpperCase();
}
document.querySelectorAll("[data-panel]").forEach((b) => b.onclick = () => navigate(b.dataset.panel));
$("startguide").onclick = () => navigate("identity");
$("theme").onclick = () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("theme").textContent = dark ? "Light mode" : "Dark mode";
  $("theme").setAttribute("aria-pressed", String(dark));
};
$("randompass").onclick = () => {
  const raw = crypto.getRandomValues(new Uint8Array(24));
  const pass = btoa(String.fromCharCode(...raw));
  raw.fill(0);
  $("newpass").value = $("confirm").value = pass;
  $("newpass").oninput();
  set("Random secret generated. Save it securely before creating keys.");
};
$("showpass").onclick = () => {
  const show = $("newpass").type === "password";
  $("newpass").type = $("confirm").type = show ? "text" : "password";
  $("showpass").textContent = show ? "Hide passphrase" : "Reveal passphrase";
  $("showpass").setAttribute("aria-pressed", String(show));
};
function hidePass() {
  $("newpass").type = $("confirm").type = "password";
  $("showpass").textContent = "Reveal passphrase";
  $("showpass").setAttribute("aria-pressed", "false");
}
$("newpass").oninput = () => {
  $("passhint").textContent = $("newpass").value.length < 16 ? "At least 16 characters required." : "Minimum length met. A longer random phrase is recommended.";
};
$("message").oninput = () => {
  $("textcount").textContent = new TextEncoder().encode($("message").value).length.toLocaleString() + " bytes";
};
$("plainfile").onchange = () => {
  $("fileinfo").textContent = $("plainfile").files[0] ? $("plainfile").files[0].size.toLocaleString() + " bytes" : "No file selected.";
};
function resetRecipient() {
  verified = null;
  $("recipientfp").textContent = "";
  $("verifiedcheck").checked = false;
  encrypted = null;
  $("sealedSave").hidden = true;
}
async function recipient() {
  return selectedPublic || await read("recipient", 16384);
}
$("usekey").onclick = () => {
  if (!identity) return;
  resetRecipient();
  selectedPublic = identity.publicKey;
  $("recipient").value = "";
  $("recipientnote").textContent = "Using public key from current key studio. Check its fingerprint.";
  navigate("encrypt");
};
function invalidateEncrypted() {
  encrypted = null;
  $("sealedSave").hidden = true;
}
function invalidateRecovered() {
  recovered?.fill(0);
  recovered = null;
  $("preview").value = "";
  $("previewlabel").hidden = true;
  $("plainSave").hidden = true;
}
$("message").addEventListener("input", invalidateEncrypted);
$("plainfile").addEventListener("change", invalidateEncrypted);
$("envelope").addEventListener("change", invalidateRecovered);
$("privatekey").addEventListener("change", invalidateRecovered);
$("source").onchange = () => {
  invalidateEncrypted();
  $("filelabel").hidden = $("source").value !== "file";
  $("textlabel").hidden = !$("filelabel").hidden;
};
run("generate", async () => {
  identity = null;
  $("keyresults").hidden = true;
  try {
    if ($("newpass").value !== $("confirm").value) throw Error("Passphrases do not match");
    identity = await createIdentity($("newpass").value);
    $("fingerprint").textContent = await fingerprint(identity.publicKey);
    $("keyresults").hidden = false;
    set("Save both keys and store the private key safely.");
  } finally {
    $("newpass").value = $("confirm").value = "";
    hidePass();
  }
});
$("pubsave").onclick = () => identity && save(identity.publicKey, "aevum-public.json");
$("privsave").onclick = () => identity && save(identity.privateKey, "aevum-private.json");
$("recipient").onchange = () => {
  selectedPublic = null;
  resetRecipient();
  $("recipientnote").textContent = $("recipient").files[0] ? "Public key file selected. Check fingerprint." : "No recipient selected.";
};
run("check", async () => {
  verified = await fingerprint(await recipient());
  $("recipientfp").textContent = verified;
  set("Compare fingerprint through a trusted channel.");
});
run("seal", async () => {
  encrypted = null;
  $("sealedSave").hidden = true;
  const pub = await recipient();
  if (!verified || verified !== await fingerprint(pub) || !$("verifiedcheck").checked) throw Error("Verify fingerprint first");
  let bytes;
  try {
    if ($("source").value === "file") {
      const f = $("plainfile").files[0];
      if (!f || f.size > MAX) throw Error("Select a file up to 32 MiB");
      bytes = new Uint8Array(await f.arrayBuffer());
    } else {
      bytes = new TextEncoder().encode($("message").value);
    }
    encrypted = await seal(bytes, pub);
    $("sealedSave").hidden = false;
    set("Encryption complete. Save envelope.");
  } finally {
    if (bytes?.byteLength) bytes.fill(0);
  }
});
$("sealedSave").onclick = () => encrypted && save(encrypted, "message.aevum");
run("open", async () => {
  recovered?.fill(0);
  recovered = null;
  $("preview").value = "";
  $("previewlabel").hidden = true;
  $("plainSave").hidden = true;
  try {
    recovered = await openEnvelope(await read("envelope", Math.ceil(MAX * 4 / 3) + 16384), await read("privatekey", 16384), $("unlock").value);
    $("plainSave").hidden = false;
    $("previewlabel").hidden = false;
    try {
      $("preview").value = new TextDecoder("utf-8", { fatal: true }).decode(recovered);
    } catch {
      $("preview").value = "Binary content \u2014 download recovered bytes.";
    }
    set("Authentication succeeded. Recovered " + recovered.length + " bytes.");
  } finally {
    $("unlock").value = "";
  }
});
$("plainSave").onclick = () => recovered && download(recovered, "recovered.bin");
$("clear").onclick = () => {
  worker?.terminate();
  worker = null;
  identity = encrypted = verified = selectedPublic = null;
  recovered?.fill(0);
  recovered = null;
  document.querySelectorAll("input,textarea").forEach((e) => {
    if (e.type === "checkbox") e.checked = false;
    else e.value = "";
  });
  $("source").value = "text";
  $("source").onchange();
  $("recipientnote").textContent = "No recipient selected.";
  $("fileinfo").textContent = "No file selected.";
  $("textcount").textContent = "0 bytes";
  $("passhint").textContent = "Your passphrase is required to unlock your private key.";
  $("benchout").textContent = "";
  $("previewlabel").hidden = true;
  ["fingerprint", "recipientfp"].forEach((id) => $(id).textContent = "");
  ["keyresults", "sealedSave", "plainSave"].forEach((id) => $(id).hidden = true);
  hidePass();
  resetDigest();
  resetInspect();
  set("Cleared. Memory erasure cannot be guaranteed.");
};
run("bench", async () => {
  const pass = "synthetic local benchmark 2026", start = performance.now(), id = await createIdentity(pass), msg = new TextEncoder().encode("Aevum synthetic self-check"), x = await seal(msg, id.publicKey), p = await openEnvelope(x, id.privateKey, pass);
  try {
    if (new TextDecoder().decode(p) !== "Aevum synthetic self-check") throw Error("Self-check failed");
    $("benchout").textContent = "Roundtrip passed \xB7 " + Math.round(performance.now() - start) + " ms (this device only)";
    set("Synthetic self-check passed.");
  } finally {
    p.fill(0);
  }
});
function resetDigest() {
  $("digestresult").hidden = true;
  $("digestout").textContent = "";
  $("digestmatch").textContent = "";
}
for (const id of ["digestfile", "digestalg", "expected"]) $(id).addEventListener(id === "expected" ? "input" : "change", resetDigest);
run("digest", async () => {
  resetDigest();
  const f = $("digestfile").files[0], alg = $("digestalg").value, expected = $("expected").value.trim().toLowerCase();
  if (!f || f.size > MAX) throw Error("Select a file up to 32 MiB");
  if (!["SHA-256", "SHA-512"].includes(alg)) throw Error("Unsupported digest");
  if (expected && (!/^[0-9a-f]+$/.test(expected) || expected.length !== (alg === "SHA-256" ? 64 : 128))) throw Error("Expected digest is not valid hexadecimal for this algorithm");
  const bytes = new Uint8Array(await f.arrayBuffer());
  try {
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest(alg, bytes)), (b) => b.toString(16).padStart(2, "0")).join("");
    $("digestout").textContent = hash;
    $("digestmatch").textContent = expected ? expected === hash ? "Digest matches." : "Digest does not match. Do not trust this file." : "No expected digest supplied.";
    $("digestresult").hidden = false;
    set("Local digest calculated.");
  } finally {
    bytes.fill(0);
  }
});
$("digestdownload").onclick = () => {
  const hash = $("digestout").textContent;
  if (hash) download($("digestalg").value + " " + hash + "\n", "aevum-digest.txt");
};
$("copyfp").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("fingerprint").textContent);
    set("Public fingerprint copied.");
  } catch {
    set("Clipboard unavailable. Select and copy the public fingerprint manually.");
  }
};
function resetInspect() {
  $("inspectresult").hidden = true;
  for (const id of ["inspectversion", "inspectsuite", "inspectrecipient", "inspectbytes"]) $(id).textContent = "";
}
$("inspectfile").onchange = resetInspect;
run("inspectbutton", async () => {
  resetInspect();
  const o = await read("inspectfile", Math.ceil(MAX * 4 / 3) + 16384), m = await invoke("inspectEnvelope", o);
  $("inspectversion").textContent = "Aevum envelope v" + m.version;
  $("inspectsuite").textContent = m.suite;
  $("inspectrecipient").textContent = m.recipient;
  $("inspectbytes").textContent = m.ciphertextBytes.toLocaleString();
  $("inspectresult").hidden = false;
  set("Structure checked. Metadata remains unauthenticated.");
});
$("inspectdecrypt").onclick = () => {
  const f = $("inspectfile").files[0];
  if (!f) return;
  const transfer = new DataTransfer();
  transfer.items.add(f);
  $("envelope").files = transfer.files;
  invalidateRecovered();
  navigate("decrypt");
  set("Envelope selected. Load the intended recipient\u2019s private key and passphrase.");
};
