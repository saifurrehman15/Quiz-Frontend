"use server";
import axios from "axios";
import { cookies } from "next/headers";
import cookieJsonDecoder from "./decode-cookie";

export const apiFetch = async ({
  method = "GET",
  data = {},
  endpoint = "/",
  headers = {},
  needToken = false,
  isFormData = false,
}) => {
  let axiosConfig;
  let response;
  try {
    const PROD_URL = process.env.API_URL;
    const DEV_URL = process.env.DEV_API_URL;
    const BASE_URL = PROD_URL;

    let url = BASE_URL ? BASE_URL + endpoint : endpoint;
    console.log("URL", BASE_URL);

    const token = needToken
      ? await cookieJsonDecoder("access_token", false)
      : null;

    axiosConfig = {
      method,
      url,
      headers: {
        ...(needToken && token
          ? { Authorization: `Bearer ${token}` }
          : isFormData
            ? { "Content-Type": "multipart/form-data" }
            : { "Content-Type": "application/json" }),
        ...headers,
      },
    };

    if (method.toUpperCase() === "GET") {
      axiosConfig.params = data;
    } else {
      axiosConfig.data = data;
    }

    response = await axios(axiosConfig);
    // console.log("RESPONSE", response.data);

    let extractError = response?.data;
    // console.log('EXTRACTERROR',extractError);

    if (extractError === null) {
      return {
        success: false,
        message: response?.data?.message,
        data: null,
        status: response.status,
      };
    }

    if (response?.data?.token) {
      const tokenGet = response?.data?.token;

      const accessExpire = new Date(tokenGet?.accessExpire);
      const refreshExpire = new Date(tokenGet?.refreshExpire);
      const settings = {
        secure: true,
        httpOnly: true,
        sameSite: 'strict',
        path: '/'
      }
      console.log(accessExpire, refreshExpire, tokenGet, settings);

      (await cookies()).set("access_token", tokenGet?.access_token, {
        expires: accessExpire,
        ...settings
      });
      (await cookies()).set("refresh_token", tokenGet?.refresh_token, {
        expires: refreshExpire,
        ...settings
      });
    }

    return {
      success: true,
      message: response?.data?.message,
      data: response.data?.data,
      status: response.status,
    };
  } catch (error) {
    console.log("ERROR", error);
    if (axios.isAxiosError(error)) {
      if (
        error?.response?.data.message === "jwt expired" ||
        error.message === "jwt expired"
      ) {

        const refreshToken = (await cookies()).get("refresh_token").value;
        const refreshData = await apiFetch({
          method: "POST",
          endpoint: "auth/refresh-token",
          headers: {
            Authorization: `Bearer ${refreshToken}`,
          },
        });

        if (refreshData.success && refreshData.data?.token) {
          const newAccessToken = refreshData?.data?.token?.access_token;
          const newRefreshToken = refreshData?.data?.token?.refresh_token;

          (await cookies()).set("access_token", newAccessToken);
          (await cookies()).set("refresh_token", newRefreshToken);

          // Retry original request with new token
          axiosConfig.headers["Authorization"] = `Bearer ${newAccessToken}`;
          const retryResponse = await axios(axiosConfig);

          return {
            success: true,
            message: retryResponse.data?.message,
            data: retryResponse.data?.data,
            status: retryResponse.status,
          };
        }
      }
      return {
        success: false,
        message: error?.response?.data.message || error.message,
        status: error.response?.data.status || 500,
      };
    }

    return {
      success: false,
      error: "An unexpected error occurred",
      status: 500,
    };
  }
};