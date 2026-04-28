import axiosClient from "../axiosClient";

export const authApi = {
  login: async (request : any) => {
    try {
      const response = await axiosClient.post<any>("/auth/login", request);
      return response.data;
    }
    catch (error : any) {
      const errorData = error.response?.data as any;
      throw errorData;
    }
  },
  logout: async () => {
    try {
      await axiosClient.post<any>("/auth/logout")
      window.location.href = "/login";
    }
    catch (error: any) {
      const errorData = error.response?.data as any;
      throw errorData;
    }
  }
};