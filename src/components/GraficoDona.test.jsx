import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import GraficoDona from "./GraficoDona";

function segmentos(contenedor) {
  return [...contenedor.querySelectorAll("circle[data-segmento]")];
}

describe("GraficoDona", () => {
  it("dibuja un tramo por dato con valor y muestra total y porcentajes", () => {
    const { container } = render(
      <GraficoDona
        titulo="Pedidos por estado"
        unidad="pedidos"
        datos={[
          { id: "pagado", etiqueta: "Pagado", valor: 3 },
          { id: "enviado", etiqueta: "Enviado", valor: 0 },
          { id: "entregado", etiqueta: "Entregado", valor: 1 },
        ]}
      />
    );

    expect(screen.getByRole("img", { name: "Pedidos por estado" })).toBeInTheDocument();
    expect(segmentos(container)).toHaveLength(2);
    // 75 % menos la separación entre tramos.
    expect(segmentos(container)[0]).toHaveAttribute("stroke-dasharray", "74.5 25.5");
    expect(segmentos(container)[1]).toHaveAttribute("stroke-dashoffset", "-50");
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("(75%)")).toBeInTheDocument();
    expect(screen.getByText("(0%)")).toBeInTheDocument();
  });

  it("dibuja el anillo completo cuando solo un dato tiene valor", () => {
    const { container } = render(
      <GraficoDona
        titulo="Estados"
        datos={[{ id: "pagado", etiqueta: "Pagado", valor: 2 }]}
      />
    );

    expect(segmentos(container)[0]).toHaveAttribute("stroke-dasharray", "100 0");
  });

  it("avisa cuando el total es cero", () => {
    render(
      <GraficoDona
        titulo="Estados"
        datos={[{ id: "pagado", etiqueta: "Pagado", valor: 0 }]}
      />
    );

    expect(screen.getByText("No hay datos para mostrar.")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
