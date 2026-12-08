import Cookies from "js-cookie";

export default function getAuthHeader() {
  const token = Cookies.get("jwt-authorization");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}
