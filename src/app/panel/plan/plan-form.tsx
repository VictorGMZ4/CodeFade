"use client";

import Form from "next/form";
import type { ReactNode } from "react";

/**
 * Formulario de «Mi plan». Lo elegido viaja en la URL y el total lo calcula el
 * servidor. Con JavaScript, elegir un plan, los profesionales o los meses
 * actualiza el total al momento sin mover la página; sin JavaScript queda el
 * botón «Calcular total».
 */
export function PlanForm({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Form
      action="/panel/plan"
      scroll={false}
      replace
      className={className}
      onChange={(event) => {
        const field = event.target;
        const autoSubmit = (field instanceof HTMLInputElement && field.type === "radio") || field instanceof HTMLSelectElement;
        if (autoSubmit) event.currentTarget.requestSubmit();
      }}
    >
      {children}
    </Form>
  );
}
