import fs from "fs";
import {
  assertNoPiiOrInvalidYear,
  compareCorporateTax115baa,
  compareRegimes,
  compute80GWithLimit,
  computeAdvanceTaxSchedule,
  computeCapitalLossSetOff,
  computeEquityCapitalGains,
  computeGratuityExemption,
  computeHraExemption,
  computeLayoffExitPackage,
  computeMsme43bhCutoff,
  computePartnerRemuneration40b,
  computePresumptiveIncome,
  computeSec80GGDeduction,
  computeTaxInterestAndFees,
  determineResidencyStatusSec6,
  findOldRegimeBreakeven,
  recommendItrAndForms,
  TaxInputValidationError,
} from "../packages/tax-engine/src/index";

const SUPPORTED_COMMANDS = [
  "compare-regimes",
  "hra",
  "80gg",
  "residency",
  "advance-tax",
  "interest",
  "itr-selector",
  "presumptive",
  "capital-gains",
  "capital-loss",
  "layoff-package",
  "gratuity",
  "breakeven",
  "80g",
  "partner-40b",
  "msme-43bh",
  "company-200",
  "self-test",
] as const;

type CliCommand = (typeof SUPPORTED_COMMANDS)[number];

function runCommand(command: CliCommand, rawPayload: unknown): unknown {
  if (command === "self-test") {
    const sampleCompare = compareRegimes(
      assertNoPiiOrInvalidYear({
        ageTier: "under_60",
        grossSalaryInr: 1_500_000,
        hraReceivedInr: 300_000,
        basicPlusDaInr: 750_000,
        annualRentPaidInr: 360_000,
        isMetroCity: true,
        presumptive44ADDigitalTurnoverInr: 0,
        presumptive44ADCashTurnoverInr: 0,
        presumptive44ADAGrossReceiptsInr: 0,
        otherIncomeInr: 10_000,
        stcgEquity111AInr: 0,
        ltcgEquity112AInr: 0,
        oldRegimeDeductions: {
          sec80C_rawInr: 150_000,
          sec80D_selfInr: 25_000,
          sec80D_parentsInr: 25_000,
          parentsSeniorCitizen: true,
          nps80CCD1BInr: 50_000,
          homeLoan24BInr: 200_000,
          eduLoan80EInr: 0,
          savingsInterest80TTA_TTBInr: 10_000,
        },
        employerNps80CCD2Inr: 0,
      })
    );
    const sampleHra = computeHraExemption({
      hraReceivedInr: 300_000,
      basicPlusDaInr: 750_000,
      annualRentPaidInr: 360_000,
      city: "Bengaluru",
    });
    return {
      ok: true,
      taxYear: "2026-27",
      engine: "taxcode-india/tax-engine",
      checks: {
        recommendedRegime: sampleCompare.recommendedRegime,
        newTaxPayableInr: sampleCompare.newRegime.totalTaxPayableInr,
        oldTaxPayableInr: sampleCompare.oldRegime.totalTaxPayableInr,
        rule279BengaluruHraInr: sampleHra,
      },
    };
  }

  const input = assertNoPiiOrInvalidYear(rawPayload);

  switch (command) {
    case "compare-regimes":
      return compareRegimes(input as Parameters<typeof compareRegimes>[0]);
    case "hra":
      return {
        exemptHraInr: computeHraExemption(
          input as Parameters<typeof computeHraExemption>[0]
        ),
      };
    case "80gg":
      return computeSec80GGDeduction(
        input as Parameters<typeof computeSec80GGDeduction>[0]
      );
    case "residency":
      return determineResidencyStatusSec6(
        input as Parameters<typeof determineResidencyStatusSec6>[0]
      );
    case "advance-tax":
      return computeAdvanceTaxSchedule(
        input as Parameters<typeof computeAdvanceTaxSchedule>[0]
      );
    case "interest":
      return computeTaxInterestAndFees(
        input as Parameters<typeof computeTaxInterestAndFees>[0]
      );
    case "itr-selector":
      return recommendItrAndForms(
        input as Parameters<typeof recommendItrAndForms>[0]
      );
    case "presumptive":
      return computePresumptiveIncome(
        input as Parameters<typeof computePresumptiveIncome>[0]
      );
    case "capital-gains":
      return computeEquityCapitalGains(
        input as Parameters<typeof computeEquityCapitalGains>[0]
      );
    case "capital-loss":
      return computeCapitalLossSetOff(
        input as Parameters<typeof computeCapitalLossSetOff>[0]
      );
    case "layoff-package":
      return computeLayoffExitPackage(
        input as Parameters<typeof computeLayoffExitPackage>[0]
      );
    case "gratuity":
      return computeGratuityExemption(
        input as Parameters<typeof computeGratuityExemption>[0]
      );
    case "breakeven":
      return findOldRegimeBreakeven(
        input as Parameters<typeof findOldRegimeBreakeven>[0]
      );
    case "80g":
      return compute80GWithLimit(
        input as Parameters<typeof compute80GWithLimit>[0]
      );
    case "partner-40b": {
      const bookProfitInr =
        typeof (input as Record<string, unknown>)?.bookProfitInr === "number"
          ? ((input as Record<string, unknown>).bookProfitInr as number)
          : 0;
      return computePartnerRemuneration40b(bookProfitInr);
    }
    case "msme-43bh":
      return computeMsme43bhCutoff(
        input as Parameters<typeof computeMsme43bhCutoff>[0]
      );
    case "company-200":
      return compareCorporateTax115baa(
        input as Parameters<typeof compareCorporateTax115baa>[0]
      );
  }
}

function readInputArg(argv: string[]): unknown {
  const jsonIdx = argv.indexOf("--json");
  if (jsonIdx !== -1 && argv[jsonIdx + 1]) {
    return JSON.parse(argv[jsonIdx + 1]);
  }
  const fileIdx = argv.indexOf("--file");
  if (fileIdx !== -1 && argv[fileIdx + 1]) {
    return JSON.parse(fs.readFileSync(argv[fileIdx + 1], "utf-8"));
  }
  if (!process.stdin.isTTY) {
    const raw = fs.readFileSync(0, "utf-8").trim();
    if (raw) return JSON.parse(raw);
  }
  throw new TaxInputValidationError(
    "MISSING_INPUT",
    "Provide anonymized JSON input via --json '{...}', --file path.json, or stdin."
  );
}

function main() {
  const argv = process.argv.slice(2);
  const cmd = (argv[0] ?? "") as CliCommand;

  if (!cmd || !SUPPORTED_COMMANDS.includes(cmd)) {
    console.error(
      JSON.stringify(
        {
          error: "USAGE",
          message: `Usage: npx tsx scripts/tax-cli.ts <${SUPPORTED_COMMANDS.join("|")}> [--json '{...}' | --file path.json]`,
        },
        null,
        2
      )
    );
    process.exit(1);
  }

  try {
    const payload = cmd === "self-test" ? {} : readInputArg(argv.slice(1));
    const result = runCommand(cmd, payload);
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const code =
      err instanceof TaxInputValidationError ? err.code : "CLI_ERROR";
    console.error(JSON.stringify({ error: code, message }, null, 2));
    process.exit(2);
  }
}

main();
