export function consultationMetrics(rows: { status: string }[], goal: number | null) {
  const completed = rows.filter(row => row.status === 'venta' || row.status === 'no_vendido').length;
  const sales = rows.filter(row => row.status === 'venta').length;
  const conversion = completed > 0 ? sales / completed : null;
  const required = goal === null ? null : goal === 0 ? 0 : conversion !== null && conversion > 0 ? Math.ceil(goal / conversion) : null;
  return { completed, sales, conversion, required };
}