import { useQuery } from "@tanstack/react-query";
import { fetchProvinces, fetchCities, fetchBarangays } from "../services/psgc";

export const useProvinces = () =>
  useQuery({
    queryKey: ["provinces"],
    queryFn: fetchProvinces,
    staleTime: 1000 * 60 * 60 * 24,
  });

export const useCities = (provinceCode: string) =>
  useQuery({
    queryKey: ["cities", provinceCode],
    queryFn: () => fetchCities(provinceCode),
    enabled: !!provinceCode,
    staleTime: 1000 * 60 * 60 * 24,
  });

export const useBarangays = (cityCode: string) =>
  useQuery({
    queryKey: ["barangays", cityCode],
    queryFn: () => fetchBarangays(cityCode),
    enabled: !!cityCode,
    staleTime: 1000 * 60 * 60 * 24,
  });
