const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatCurrency(value: number | string) {
  return currency.format(Number(value));
}

// Sem new Date(): leria como UTC e mostraria o dia anterior no Brasil.
export function formatDate(date: string | null) {
  if (!date) {
    return '-';
  }
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

export function formatCpf(cpf: string) {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}
