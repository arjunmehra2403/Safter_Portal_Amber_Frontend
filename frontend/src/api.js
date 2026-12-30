const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export async function api(path, { method = "GET", body, blob } = {}) {
  const form = body instanceof FormData;
  const headers = {
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  };
  if (body && !form) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: form ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Check that the backend is running.",
    );
  }
  if (!res.ok) {
    if (res.status === 401 && path !== "/login") {
      sessionStorage.clear();
      location.reload();
    }
    throw new Error(
      (await res.json().catch(() => ({}))).message ||
        "The request failed. Please try again.",
    );
  }
  return blob ? res.blob() : res.json();
}
export async function download(path, name) {
  const url = URL.createObjectURL(await api(path, { blob: true }));
  Object.assign(document.createElement("a"), {
    href: url,
    download: name,
  }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
