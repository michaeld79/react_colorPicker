import client from "./client";

export const listAnnouncements = () => client.get("/announcements").then((r) => r.data);

export const createAnnouncement = (payload) =>
  client.post("/announcements", payload).then((r) => r.data);

export const updateAnnouncement = (id, payload) =>
  client.put(`/announcements/${id}`, payload).then((r) => r.data);

export const deleteAnnouncement = (id) => client.delete(`/announcements/${id}`);
