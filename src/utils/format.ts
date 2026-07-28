// Helper for Pakistan Rupee (PKR) currency formatting
export function formatPKR(amount: number): string {
  return '₨ ' + amount.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// Pakistan Tax Slab calculation helper
export function calculatePakistanTax(
  grossSalaryPKR: number,
  overtimePkr: number = 0,
  holidayPayPkr: number = 0,
  bonusPkr: number = 0,
  customDeductionPkr: number = 0
) {
  const totalAdditions = (overtimePkr || 0) + (holidayPayPkr || 0) + (bonusPkr || 0);
  const totalGrossMonthly = grossSalaryPKR + totalAdditions;

  // Annualized base
  const annual = totalGrossMonthly * 12;
  let annualTax = 0;

  if (annual <= 600000) {
    annualTax = 0;
  } else if (annual <= 1200000) {
    annualTax = (annual - 600000) * 0.025;
  } else if (annual <= 2200000) {
    annualTax = 15000 + (annual - 1200000) * 0.125;
  } else if (annual <= 3200000) {
    annualTax = 140000 + (annual - 2200000) * 0.225;
  } else if (annual <= 4100000) {
    annualTax = 365000 + (annual - 3200000) * 0.275;
  } else {
    annualTax = 612500 + (annual - 4100000) * 0.35;
  }

  const monthlyTax = Math.round(annualTax / 12);
  const basicSalary = Math.round(grossSalaryPKR * 0.50);
  const houseRent = Math.round(grossSalaryPKR * 0.45);
  const utilities = Math.round(grossSalaryPKR * 0.05);
  const eobi = 600; // Fixed EOBI PKR 600
  const providentFund = Math.round(grossSalaryPKR * 0.05);

  const totalDeductions = monthlyTax + eobi + providentFund + (customDeductionPkr || 0);
  const netSalary = Math.max(0, totalGrossMonthly - totalDeductions);

  return {
    annual,
    annualTax: Math.round(annualTax),
    monthlyTax,
    basicSalary,
    houseRent,
    utilities,
    eobi,
    providentFund,
    totalAdditions,
    totalGrossMonthly,
    customDeductions: customDeductionPkr || 0,
    totalDeductions,
    netSalary,
  };
}
