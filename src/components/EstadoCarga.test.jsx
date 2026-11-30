import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import EstadoCarga from "./EstadoCarga";

describe("EstadoCarga", () => {
  it("avisa que los productos se están cargando", () => {
    render(<EstadoCarga error="" />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando productos..."
    );
  });

  it("muestra el mensaje de error", () => {
    render(<EstadoCarga error="No se pudieron cargar los productos." />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "No se pudieron cargar los productos."
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
