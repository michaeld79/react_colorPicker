import client from "./client";

export const login = (email, password) =>
  client.post("/auth/login", { email, password }).then((r) => r.data);

export const logout = () => client.post("/auth/logout").then((r) => r.data);

export const fetchMe = () => client.get("/auth/me").then((r) => r.data);

export const changePassword = (newPassword, confirmPassword) =>
  client
    .put("/auth/change-password", {
      new_password: newPassword,
      confirm_password: confirmPassword,
    })
    .then((r) => r.data);
