import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import GraficoColumnas from "./GraficoColumnas";

describe("GraficoColumnas", () => {
  it("dibuja columnas proporcionales al valor más alto", () => {
    const { container } = render(
      <GraficoColumnas
        titulo="Ventas por día"
        formato={(valor) => `$${valor}`}
        datos={[
          { id: "a", etiqueta: "30-11", valor: 400 },
          { id: "b", etiqueta: "01-12", valor: 100 },
        ]}
      />
    );

    expect(screen.getByRole("list", { name: "Ventas por día" })).toBeInTheDocument();
    expect(screen.getByText("$400")).toBeInTheDocument();
    expect(screen.getByText("01-12")).toBeInTheDocument();
    expect(container.querySelector('[data-columna="a"]')).toHaveStyle({ height: "160px" });
    expect(container.querySelector('[data-columna="b"]')).toHaveStyle({ height: "40px" });
  });

  it("muestra el valor sin formato si no se indica uno", () => {
    render(
      <GraficoColumnas titulo="Ventas" datos={[{ id: "a", etiqueta: "Lunes", valor: 0 }]} />
    );

    expect(screen.getByRole("listitem")).toHaveAttribute("title", "Lunes: 0");
  });

  it("avisa cuando no hay datos", () => {
    render(<GraficoColumnas titulo="Ventas" datos={[]} />);

    expect(screen.getByText("No hay datos para mostrar.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
