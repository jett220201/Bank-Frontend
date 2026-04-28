import axiosClient from "../axiosClient";

export const loansApi = {
    register: async (request : any) => {
        try {
            const response = await axiosClient.post("/loan/new", request);
            return response.data;
        }
        catch (error : any) {
            const errorData = error.response?.data as any;
            throw errorData;
        }
    },
    approve: async (loanId : number) => {
        try {
            const response = await axiosClient.post(`/loan/approve?loanId=${loanId}`);
            return response.data;
        }
        catch (error : any) {
            const errorData = error.response?.data as any;
            throw errorData;
        }
    },
    reject: async (loanId : number) => {
        try {
            const response = await axiosClient.post(`/loan/reject?loanId=${loanId}`);
            return response.data;
        }
        catch (error : any) {
            const errorData = error.response?.data as any;
            throw errorData;
        }
    },
    list: async () => {
        try {
            const response = await axiosClient.get("/loan/list");
            return response.data;
        }
        catch (error : any) {
            const errorData = error.response?.data as any;
            throw errorData;
        }
    }
}