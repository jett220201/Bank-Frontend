import axiosClient from "../axiosClient";

export const userApi = {
    register: async (request : any) => {
        try {
            const response = await axiosClient.post("/user/new", request);
            return response.data;
        }
        catch (error : any) {
            const errorData = error.response?.data as any;
            throw errorData;
        }
    },
}