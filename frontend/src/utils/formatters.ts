import axios from 'axios';

export function formatMXN(value: number | string): string {
  const numericValue = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (Number.isNaN(numericValue)) {
    return '$ 0.00';
  }
  const formatted = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericValue);
  return `$ ${formatted}`;
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '-';
  const datePart = dateString.split('T')[0];
  const parts = datePart.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
}

export function extractApiError(
  error: unknown,
  fallback = 'Ocurrió un error inesperado al comunicarse con el servidor.'
): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  if (!error.response) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté activo.';
  }

  const data = error.response.data;
  if (!data) {
    return fallback;
  }

  if (typeof data === 'string') {
    return data;
  }

  if (typeof data.detail === 'string') {
    return data.detail;
  }

  if (typeof data === 'object') {
    const messages: string[] = [];
    for (const [field, value] of Object.entries(data)) {
      if (Array.isArray(value) && value.length > 0) {
        messages.push(`${field}: ${value.join(', ')}`);
      } else if (typeof value === 'string') {
        messages.push(`${field}: ${value}`);
      }
    }
    if (messages.length > 0) {
      return messages.join(' | ');
    }
  }

  return fallback;
}
