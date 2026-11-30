import { useEffect, useState } from "react";
import { listarProductos } from "../data/catalogoApi";

export function useProductos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        listarProductos()
            .then((datos) => {
                if (activo) setProductos(datos);
            })
            .catch(() => {
                if (activo) setError("No se pudieron cargar los productos.");
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, []);

    return { productos, cargando, error };
}