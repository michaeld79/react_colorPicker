import client from "./client";

export const listDocuments = () => client.get("/documents").then((r) => r.data);

export const getDocument = (id) => client.get(`/documents/${id}`).then((r) => r.data);

export const createDocument = (formData) =>
  client
    .post("/documents", formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);

export const updateDocument = (id, payload) =>
  client.put(`/documents/${id}`, payload).then((r) => r.data);

export const signDocument = (id) => client.post(`/documents/${id}/sign`).then((r) => r.data);

export const getDocumentSignatures = (id) =>
  client.get(`/documents/${id}/signatures`).then((r) => r.data);

export const documentDownloadUrl = (id) => `/api/documents/${id}/download`;
