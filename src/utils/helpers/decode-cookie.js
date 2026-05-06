"use server";

import { cookies } from "next/headers";

const cookieJsonDecoder = async (key, withJSON = true) => {
  const value = (await cookies()).get(key)?.value;
  // console.log(value,key);
  
  return value ? (withJSON ? JSON.parse(value) : value) : null;
};

export default cookieJsonDecoder;