import axios from "axios";

export const API_URL = process.env.API_URL || "http://localhost:3001/v1";

const publicApi = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});


export default publicApi;
