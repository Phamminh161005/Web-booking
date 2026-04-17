import http from "./http";

export const getUsers = async () => {
  const { data } = await http.get("/users");
  return data;
};

// Hàm thay đổi trạng thái: Truyền ID và trạng thái mới (ACTIVE hoặc BLOCKED)
export const updateUserStatus = async (id: number, status: string) => {
  return await http.patch(`/users/${id}/status`, { status });
};
