import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import GraficoBarras from "./GraficoBarras";

describe("GraficoBarras", () => {
  it("dibuja barras proporcionales al valor más alto", () => {
    render(
      <GraficoBarras
        titulo="Ventas"
        datos={[
          { id: "a", etiqueta: "Mouse", valor: 4 },
          { id: "b", etiqueta: "Laptop", valor: 1, color: "bg-danger" },
        ]}
      />
    );

    expect(screen.getByRole("heading", { name: "Ventas" })).toBeInTheDocument();

    const mouse = screen.getByRole("progressbar", { name: "Mouse" });
    const laptop = screen.getByRole("progressbar", { name: "Laptop" });

    expect(mouse).toHaveAttribute("aria-valuenow", "4");
    expect(mouse.firstChild).toHaveStyle({ width: "100%" });
    expect(mouse.firstChild).toHaveClass("bg-primary");
    expect(laptop.firstChild).toHaveStyle({ width: "25%" });
    expect(laptop.firstChild).toHaveClass("bg-danger");
  });

  it("deja las barras vacías cuando todos los valores son cero", () => {
    render(
      <GraficoBarras
        titulo="Estados"
        datos={[{ id: "a", etiqueta: "Pagado", valor: 0 }]}
      />
    );

    expect(
      screen.getByRole("progressbar", { name: "Pagado" }).firstChild
    ).toHaveStyle({ width: "0%" });
  });

  it("avisa cuando no hay datos", () => {
    render(<GraficoBarras titulo="Ventas" datos={[]} />);

    expect(screen.getByText("No hay datos para mostrar.")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
