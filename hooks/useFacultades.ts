import { facultadService } from "@/services/facultadService";
import { Facultad } from "@/types/api";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";

export const useFacultades = () => {
  const [facultades, setFacultades] = useState<Facultad[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFacultades = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        if (facultades.length === 0) {
          setLoading(true);
        }
      }
      setError(null);
      try {
        const data = await facultadService.getFacultades((freshData) => {
          setFacultades(freshData);
          setLoading(false);
        });
        setFacultades(data);

        if (data && data.length > 0) {
          setLoading(false);
        }
      } catch (err) {
        console.error("Error al obtener facultades:", err);
        const errorMessage = "No se pudieron cargar las facultades.";
        setError(errorMessage);

        if (facultades.length === 0) {
          Alert.alert("Error", errorMessage);
        }
      } finally {
        setRefreshing(false);
      }
    },
    [facultades.length],
  );

  useEffect(() => {
    fetchFacultades();
  }, []);

  const refresh = () => fetchFacultades(true);

  const formattedForSelection = useMemo(
    () =>
      facultades.map((f) => ({
        label: f.nombre,
        value: f.id?.toString() || "",
      })),
    [facultades],
  );

  return {
    facultades,
    loading,
    refreshing,
    error,
    refresh,
    formattedForSelection,
  };
};
