import { describe, expect, it } from 'bun:test';
import {
  clamp,
  calculateRoi,
  formatWorkdays,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  ROI_LIMITS,
} from './roi';

describe('ROI Calculator - Clamp and Sanitization', () => {
  it('should clamp numbers within valid range', () => {
    expect(clamp(10, 2, 30)).toBe(10);
    expect(clamp(1, 2, 30)).toBe(2);
    expect(clamp(50, 2, 30)).toBe(30);
  });

  it('should handle NaN, undefined, null or invalid inputs with default or min value', () => {
    expect(clamp(NaN, 2, 30, 10)).toBe(10);
    expect(clamp(Number.NaN, 2, 30)).toBe(2);
    // @ts-expect-error testing invalid type
    expect(clamp(undefined, 2, 30, 10)).toBe(10);
    // @ts-expect-error testing invalid type
    expect(clamp(null, 2, 30, 10)).toBe(10);
    // @ts-expect-error testing invalid type
    expect(clamp('invalid', 2, 30, 10)).toBe(10);
  });

  it('should handle negative values by returning the minimum allowed', () => {
    expect(clamp(-5, 2, 30)).toBe(2);
    expect(clamp(-100, 15, 60)).toBe(15);
    expect(clamp(0, 1, 15)).toBe(1);
  });
});

describe('ROI Calculator - calculateRoi', () => {
  it('should calculate expected values with default inputs (10h, 25€/h, 2 people)', () => {
    // 10 * 2 * 4.33 * 0.65 = 56.29 -> Math.round -> 56 hours/month
    // 56 * 25 * 12 = 16,800 €/year
    const result = calculateRoi({
      hoursPerWeek: 10,
      hourlyCost: 25,
      teamSize: 2,
    });

    expect(result.hoursPerWeek).toBe(10);
    expect(result.hourlyCost).toBe(25);
    expect(result.teamSize).toBe(2);
    expect(result.monthlyHoursSaved).toBe(56);
    expect(result.annualSavings).toBe(16800);
    expect(result.workdaysSaved).toBe(7);
    expect(result.diagnosis).toBe('Automatización de Facturas & Flujos de Trabajo');
    expect(result.whatsappMessage).toContain('56');
    expect(result.whatsappMessage).toContain('16.800');
  });

  it('should calculate workdaysSaved with one decimal precision', () => {
    // 2h * 1 person * 4.33 * 0.65 = 5.629 -> 6h/month
    // 6 / 8 = 0.75 -> 0.8 workdays
    const result = calculateRoi({
      hoursPerWeek: 2,
      hourlyCost: 20,
      teamSize: 1,
    });
    expect(result.monthlyHoursSaved).toBe(6);
    expect(result.workdaysSaved).toBe(0.8);
  });

  it('should clamp input values that exceed lower or upper boundaries', () => {
    const result = calculateRoi({
      hoursPerWeek: 0, // Clamped to 2
      hourlyCost: 5,   // Clamped to 15
      teamSize: 50,    // Clamped to 15
    });

    expect(result.hoursPerWeek).toBe(ROI_LIMITS.HOURS_PER_WEEK.min);
    expect(result.hourlyCost).toBe(ROI_LIMITS.HOURLY_COST.min);
    expect(result.teamSize).toBe(ROI_LIMITS.TEAM_SIZE.max);

    // 2 * 15 * 4.33 * 0.65 = 84.435 -> Math.round -> 84 hours/month
    // 84 * 15 * 12 = 15,120 €/year
    expect(result.monthlyHoursSaved).toBe(84);
    expect(result.annualSavings).toBe(15120);
  });

  it('should assign a dynamic diagnosis depending on parameters', () => {
    const smallSolo = calculateRoi({ hoursPerWeek: 5, hourlyCost: 20, teamSize: 1 });
    expect(smallSolo.diagnosis).toBe('Automatización con IA para Autónomos & Tareas Repetitivas');

    const heavyRAG = calculateRoi({ hoursPerWeek: 20, hourlyCost: 30, teamSize: 2 });
    expect(heavyRAG.diagnosis).toBe('Asistente Documental RAG & Automatización de Procesos');

    const bigTeam = calculateRoi({ hoursPerWeek: 12, hourlyCost: 25, teamSize: 6 });
    expect(bigTeam.diagnosis).toBe('Sistema Operativo Digital & Mini-CRM a Medida');
  });
});

describe('ROI Calculator - WhatsApp URL and message generation', () => {
  it('should build a safe and clean whatsapp message', () => {
    const msg = buildWhatsAppMessage({
      monthlyHoursSaved: 56,
      annualSavings: 16800,
      teamSize: 2,
      hoursPerWeek: 10,
    });

    expect(msg).toContain('56h al mes');
    expect(msg).toContain('16.800 €');
    expect(msg).toContain('2 personas');
  });

  it('should format singular team size as "1 persona" in whatsapp message', () => {
    const msg = buildWhatsAppMessage({
      monthlyHoursSaved: 12,
      annualSavings: 3600,
      teamSize: 1,
      hoursPerWeek: 4,
    });

    expect(msg).toContain('1 persona');
    expect(msg).not.toContain('1 personas');
  });

  it('should build a valid wa.me URL with encoded query string', () => {
    const url = buildWhatsAppUrl('34618808725', 'Hola, quiero ahorrar 56h al mes.');
    expect(url.startsWith('https://wa.me/34618808725?text=')).toBe(true);
    expect(url).toContain('Hola%2C%20quiero%20ahorrar%2056h%20al%20mes.');
  });

  it('should strip special characters from phone number and fallback safely', () => {
    const url = buildWhatsAppUrl('+34 (618) 80-87-25', 'Test');
    expect(url.startsWith('https://wa.me/34618808725?text=')).toBe(true);

    const fallbackUrl = buildWhatsAppUrl('', 'Test');
    expect(fallbackUrl.startsWith('https://wa.me/34600000000?text=')).toBe(true);
  });
});

describe('ROI Calculator - formatWorkdays (es-ES locale & grammar)', () => {
  it('should format decimal values with comma and plural agreement', () => {
    expect(formatWorkdays(0.8)).toBe('0,8 jornadas completas');
    expect(formatWorkdays(12.5)).toBe('12,5 jornadas completas');
  });

  it('should format singular integer as "1 jornada completa"', () => {
    expect(formatWorkdays(1)).toBe('1 jornada completa');
  });

  it('should format plural integers with plural agreement', () => {
    expect(formatWorkdays(7)).toBe('7 jornadas completas');
  });
});
