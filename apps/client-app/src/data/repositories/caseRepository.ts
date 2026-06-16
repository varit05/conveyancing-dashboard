import type { CaseData } from "../models/case";
import caseJson from "../../data-files/case.json";

export function loadAllCases(): CaseData[] {
  const caseData = caseJson as {
    case: CaseData["case"];
    property: CaseData["property"];
    parties: CaseData["parties"];
    financials: CaseData["financials"];
  };

  return [
    {
      case: caseData.case,
      property: caseData.property,
      parties: caseData.parties,
      financials: caseData.financials,
    },
  ];
}

export function getCaseById(caseId: string): CaseData | undefined {
  return loadAllCases().find((c) => c.case.id === caseId);
}