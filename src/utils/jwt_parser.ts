import * as jwt from "jsonwebtoken";

export const JWT_Decoder = (token: string) => {
  const decoded_jwt = jwt.decode(token);

  return decoded_jwt;
};
