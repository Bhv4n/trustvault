import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 60_000, // 60s — blockchain tx can be slow
});

export interface StoreDocumentResponse {
  success: boolean;
  message: string;
  document: {
    _id: string;
    fileName: string;
    fileSize: number;
    docHash: string;
    ipfsCID: string | null;
    ipfsURL: string | null;
    txHash: string;
    blockNumber: number;
    status: string;
    createdAt: string;
    etherscanURL: string;
  };
}

export interface VerifyDocumentResponse {
  verified: boolean;
  docHash: string;
  onChain: {
    docHash: string;
    ipfsCID: string;
    fileName: string;
    uploader: string;
    timestamp: number;
    registeredAt: string;
  } | null;
  metadata: StoreDocumentResponse["document"] | null;
  etherscanURL: string | null;
}

export interface DocumentListResponse {
  documents: StoreDocumentResponse["document"][];
  total: number;
}

/** Upload a file and register it on blockchain */
export async function storeDocument(
  file: File,
  userId = "anonymous"
): Promise<StoreDocumentResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("userId", userId);

  const { data } = await api.post<StoreDocumentResponse>(
    "/document/store",
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
}

/** Verify a document by file upload or hash string */
export async function verifyDocument(
  input: File | string
): Promise<VerifyDocumentResponse> {
  if (typeof input === "string") {
    const { data } = await api.post<VerifyDocumentResponse>(
      "/document/verify",
      { docHash: input }
    );
    return data;
  }

  const form = new FormData();
  form.append("file", input);
  const { data } = await api.post<VerifyDocumentResponse>(
    "/document/verify",
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
}

/** Get document list */
export async function listDocuments(
  userId?: string,
  limit = 20
): Promise<DocumentListResponse> {
  const params: Record<string, string | number> = { limit };
  if (userId) params.userId = userId;
  const { data } = await api.get<DocumentListResponse>("/document/list", {
    params,
  });
  return data;
}

/** Compute SHA-256 in the browser (for preview before upload) */
export async function computeHashInBrowser(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
