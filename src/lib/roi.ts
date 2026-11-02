/**
 * Pure business logic for the ROI and Automation Savings Calculator.
 * Designed to be zero-dependency, safe, and easily testable.
 */

export interface RoiLimitsConfig {
  min: number;
  max: number;
  default: number;
  step: number;
}

export const ROI_LIMITS = {
  HOURS_PER_WEEK: { min: 2, max: 30, default: 10, step: 1 } as RoiLimitsConfig,
  HOURLY_COST: { min: 15, max: 60, default: 25, step: 5 } as RoiLimitsConfig,
  TEAM_SIZE: { min: 1, max: 15, default: 2, step: 1 } as RoiLimitsConfig,
} as const;

export const AUTOMATION_RATE = 0.65;
export const WEEKS_PER_MONTH = 4.33;
export const MONTHS_PER_YEAR = 12;

export interface RoiInput {
  hoursPerWeek: number;
  hourlyCost: number;
  teamSize: number;
}

export interface RoiResult {
  hoursPerWeek: number;
  hourlyCost: number;
  teamSize: number;
  monthlyHoursSaved: number;
  annualSavings: number;
  workdaysSaved: number;
  diagnosis: string;
  whatsappMessage: string;
}

/**
 * Clamps an input number within [min, max] range.
 * If the input is NaN or invalid type, falls back to fallbackVal or min.
 */
export function clamp(val: unknown, min: number, max: number, fallbackVal?: number): number {
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
    return fallbackVal !== undefined ? fallbackVal : min;
  }
  if (val < min) return min;
  if (val > max) return max;
  return val;
}

/**
 * Assigns an advisory diagnosis tailored to the workload and team configuration.
 */
export function getSuggestedDiagnosis(hoursPerWeek: number, teamSize: number): string {
  if (teamSize >= 5 || hoursPerWeek * teamSize >= 50) {
    return 'Sistema Operativo Digital & Mini-CRM a Medida';
  }
  if (hoursPerWeek >= 15) {
    return 'Asistente Documental RAG & Automatización de Procesos';
  }
  if (teamSize > 1) {
    return 'Automatización de Facturas & Flujos de Trabajo';
  }
  return 'Automatización con IA para Autónomos & Tareas Repetitivas';
}

/**
 * Formats a number as a Spanish currency or unit string (e.g., 16.800).
 */
export function formatNumber(val: number): string {
  return new Intl.NumberFormat('es-ES').format(val);
}

/**
 * Formats workdays count in Spanish (es-ES) with comma decimal and grammatical singular/plural agreement.
 * Examples:
 *   formatWorkdays(0.8)  => "0,8 jornadas completas"
 *   formatWorkdays(1)    => "1 jornada completa"
 *   formatWorkdays(7)    => "7 jornadas completas"
 *   formatWorkdays(12.5) => "12,5 jornadas completas"
 */
export function formatWorkdays(n: number): string {
  const formattedNumber = new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(n);
  const noun = n === 1 ? 'jornada completa' : 'jornadas completas';
  return `${formattedNumber} ${noun}`;
}

/**
 * Constructs a clean, safe WhatsApp pre-filled message text.
 */
export function buildWhatsAppMessage(params: {
  monthlyHoursSaved: number;
  annualSavings: number;
  teamSize: number;
  hoursPerWeek: number;
}): string {
  const teamLabel = params.teamSize === 1 ? '1 persona' : `${params.teamSize} personas`;
  return `Hola Javi, he probado la calculadora de tu web (ahorro estimado: ${params.monthlyHoursSaved}h al mes y ${formatNumber(params.annualSavings)} €/año para un equipo de ${teamLabel} con ${params.hoursPerWeek}h/semana en tareas repetitivas). Me gustaría solicitar una sesión de diagnóstico para mi negocio.`;
}

/**
 * Builds a sanitized wa.me link with the message encoded safely.
 */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = (phoneNumber || '').replace(/[^0-9]/g, '') || '34600000000';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Calculates monthly hours saved and estimated annual monetary savings.
 */
export function calculateRoi(input: Partial<RoiInput>): RoiResult {
  const hoursPerWeek = clamp(
    input.hoursPerWeek,
    ROI_LIMITS.HOURS_PER_WEEK.min,
    ROI_LIMITS.HOURS_PER_WEEK.max,
    ROI_LIMITS.HOURS_PER_WEEK.default
  );

  const hourlyCost = clamp(
    input.hourlyCost,
    ROI_LIMITS.HOURLY_COST.min,
    ROI_LIMITS.HOURLY_COST.max,
    ROI_LIMITS.HOURLY_COST.default
  );

  const teamSize = clamp(
    input.teamSize,
    ROI_LIMITS.TEAM_SIZE.min,
    ROI_LIMITS.TEAM_SIZE.max,
    ROI_LIMITS.TEAM_SIZE.default
  );

  // Raw monthly hours released
  const rawMonthlyHours = hoursPerWeek * teamSize * WEEKS_PER_MONTH * AUTOMATION_RATE;
  const monthlyHoursSaved = Math.round(rawMonthlyHours);

  // Equivalent workdays saved (8h workday), rounded to 1 decimal place
  const workdaysSaved = Math.round((monthlyHoursSaved / 8) * 10) / 10;

  // Annual savings in Euros
  const rawAnnualSavings = monthlyHoursSaved * hourlyCost * MONTHS_PER_YEAR;
  const annualSavings = Math.round(rawAnnualSavings);

  const diagnosis = getSuggestedDiagnosis(hoursPerWeek, teamSize);

  const whatsappMessage = buildWhatsAppMessage({
    monthlyHoursSaved,
    annualSavings,
    teamSize,
    hoursPerWeek,
  });

  return {
    hoursPerWeek,
    hourlyCost,
    teamSize,
    monthlyHoursSaved,
    annualSavings,
    workdaysSaved,
    diagnosis,
    whatsappMessage,
  };
}
