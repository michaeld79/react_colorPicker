import client from "./client";

export const listUsers = () => client.get("/users").then((r) => r.data);

export const createUser = (payload) => client.post("/users", payload).then((r) => r.data);

export const updateUser = (id, payload) =>
  client.put(`/users/${id}`, payload).then((r) => r.data);

export const toggleBlockUser = (id, isActive) =>
  client.put(`/users/${id}/block`, { is_active: isActive }).then((r) => r.data);

export const resetUserPassword = (id) =>
  client.post(`/users/${id}/reset-password`).then((r) => r.data);

export const changeOwnPassword = (currentPassword, newPassword, confirmPassword) =>
  client
    .put("/users/me/password", {
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    })
    .then((r) => r.data);
