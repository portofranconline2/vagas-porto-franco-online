"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** Número que sobe de 0 até o valor real. Com "reduzir movimento" ativo, mostra o valor direto. */
export function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [animado, setAnimado] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const controle = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (v) => setAnimado(Math.round(v)),
    });
    return () => controle.stop();
  }, [value, reduce]);

  const mostrado = reduce ? value : animado;
  return <span>{mostrado.toLocaleString("pt-BR")}</span>;
}
