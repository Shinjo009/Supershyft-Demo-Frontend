/**
 * Demo report helpers.
 * Bio-AI opens the bundled demo PDF; Blood remains showcase-only.
 */

export const DEMO_BIO_AI_REPORT_PDF_PATH = `${process.env.PUBLIC_URL || ''}/BIO-AI-report-M.pdf`;

const openReportUrl = (reportUrl) => {
  const link = document.createElement('a');
  link.href = reportUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const hasAvailableHealthReports = async () => true;

export const openBioAiHealthReport = async () => {
  openReportUrl(DEMO_BIO_AI_REPORT_PDF_PATH);
};

/** Blood report remains a non-opening showcase entry for the demo. */
export const openBloodHealthReport = async () => {};
