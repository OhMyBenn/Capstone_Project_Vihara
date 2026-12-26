const base = import.meta.env.VITE_API_URL || "/api";
export const demo = false;

export async function readWebsite() {
  const response = await fetch(base + "/vihara", { cache: "no-store" });
  if (!response.ok) throw new Error("Gagal memuat informasi.");
  return response.json();
}

export async function manageContent(token, payload) {
  let response, result;
  try {
    response = await fetch(base + "/manage", {
      method: payload ? "PUT" : "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: "Bearer " + token.trim(),
      },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    result = await response.json();
  } catch {
    throw new Error("Tidak dapat menghubungi server. Silakan coba lagi.");
  }
  if (response.ok) return result;
  if (response.status === 429)
    throw new Error("Terlalu banyak percobaan. Coba lagi sebentar.");
  if (response.status === 409)
    throw new Error(
      "Data berubah di sesi lain. Salin suntingan Anda, lalu muat ulang halaman dan masuk kembali.",
    );
  if (result.errors) {
    const keys = Object.keys(result.errors);
    if (keys.some((key) => key.endsWith("drive_folder")))
      throw new Error("Periksa tautan atau ID folder Google Drive.");
    if (keys.some((key) => key.endsWith(".image")))
      throw new Error(
        "Gunakan alamat gambar HTTPS atau jalur /images/nama.webp.",
      );
    throw new Error("Periksa kolom berikut — " + keys.join(", "));
  }
  throw new Error(result.message || "Perubahan belum tersimpan.");
}

async function feedbackRequest(path, options) {
  let response;
  try {
    response = await fetch(base + path, { cache: "no-store", ...options });
  } catch {
    throw new Error(
      "Tidak dapat menghubungi server. Periksa koneksi Anda dan coba lagi.",
    );
  }
  if (response.status === 429)
    throw new Error(
      path === "/feedback/email"
        ? "Batas permintaan tercapai. Coba lagi nanti atau gunakan kode pribadi Anda."
        : "Terlalu banyak permintaan. Coba lagi dalam satu menit.",
    );
  if (response.status === 401)
    throw new Error("Silakan masuk kembali sebagai admin.");
  if ([404, 409, 410, 503].includes(response.status)) {
    const result = await response.json().catch(() => ({}));
    throw new Error(
      result.message ||
        "Data tidak ditemukan. Muat ulang halaman dan coba lagi.",
    );
  }
  if (response.status === 422) {
    const { errors } = await response.json();
    throw new Error(Object.values(errors).flat()[0]);
  }
  if (!response.ok)
    throw new Error("Terjadi kendala pada server. Silakan coba lagi.");
  return response.json();
}

export function sendFeedback(payload) {
  return feedbackRequest("/feedback", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function readFeedback(token, topic, page, pending) {
  const query = new URLSearchParams({ page });
  if (pending) query.set("pending", "1");
  if (topic) query.set("topic", topic);
  return feedbackRequest("/manage/feedback?" + query, {
    headers: {
      Accept: "application/json",
      Authorization: "Bearer " + token.trim(),
    },
  });
}

export function checkFeedback(code) {
  return feedbackRequest("/feedback/check", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
}

export function replyFeedback(token, id, reply) {
  return feedbackRequest("/manage/feedback/" + id + "/reply", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: "Bearer " + token.trim(),
    },
    body: JSON.stringify({ reply }),
  });
}

export function requestEmail(setup, email) {
  return feedbackRequest("/feedback/email", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ setup, email }),
  });
}

export function confirmEmail(token) {
  return feedbackRequest("/feedback/email/verify", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
}