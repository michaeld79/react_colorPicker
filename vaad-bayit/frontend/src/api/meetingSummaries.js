import client from "./client";

export const listMeetingSummaries = () => client.get("/meeting-summaries").then((r) => r.data);

export const getMeetingSummary = (id) =>
  client.get(`/meeting-summaries/${id}`).then((r) => r.data);

export const createMeetingSummary = (formData) =>
  client
    .post("/meeting-summaries", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const updateMeetingSummary = (id, formData) =>
  client
    .put(`/meeting-summaries/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);

export const deleteMeetingSummary = (id) => client.delete(`/meeting-summaries/${id}`);

export const attachmentDownloadUrl = (summaryId, attachmentId) =>
  `/api/meeting-summaries/${summaryId}/attachments/${attachmentId}/download`;
