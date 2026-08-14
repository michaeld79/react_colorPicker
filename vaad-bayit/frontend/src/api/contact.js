import client from "./client";

export const sendContactMessage = (payload) => client.post("/contact", payload).then((r) => r.data);

export const listContactMessages = (unreadOnly) =>
  client.get("/contact", { params: unreadOnly ? { unread: "true" } : {} }).then((r) => r.data);

export const markMessageRead = (id) => client.put(`/contact/${id}/read`).then((r) => r.data);
