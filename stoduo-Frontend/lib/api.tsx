const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Opsi permintaan API JSON, termasuk autentikasi menggunakan token Bearer.
type ApiOptions = {
  method?: string;
  body?: unknown;
  token?: string;
};

// Mengirim permintaan ke backend dan mengembalikan respons dalam format JSON.
export async function apiRequest(endpoint: string, options: ApiOptions = {}) {
  const { method = "GET", body, token } = options;

  const requestOptions: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
  };

  if (body !== undefined) {
    requestOptions.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${endpoint}`, requestOptions);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Terjadi kesalahan pada API");
  }

  return data;
}
