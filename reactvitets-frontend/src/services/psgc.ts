const BASE_URL = "https://psgc.gitlab.io/api";

export const fetchProvinces = async () => {
  const res = await fetch(`${BASE_URL}/provinces/`);
  return res.json();
};

export const fetchCities = async (provinceCode: string) => {
  const res = await fetch(
    `${BASE_URL}/provinces/${provinceCode}/cities-municipalities/`
  );
  return res.json();
};

export const fetchBarangays = async (cityCode: string) => {
  const res = await fetch(
    `${BASE_URL}/cities-municipalities/${cityCode}/barangays/`
  );
  return res.json();
};
