/// <reference types="cypress" />

// Helper: Fill the PCA form
function fillPCA({
  tickers = "",
  start = "",
  end = "",
  timePeriod = "Daily Returns",
  returnMatrix = "Correlation Matrix",
  normalize = "No"
}) {

  // Tickers
  cy.get("#symbols")
    .clear()
    .type(tickers, { delay: 0 });

  // Start Date
  cy.get("#startDate")
    .clear()
    .type(start, { delay: 0 });

  // End Date
  cy.get("#endDate")
    .clear()
    .type(end, { delay: 0 });

  // Time Period
  cy.get("#timePeriod").select(timePeriod);

  // Return Matrix
  cy.get("#useCorrelationMatrix").select(returnMatrix);

  // Normalize Components
  cy.get("#normalizeComponentWeights").select(normalize);
}

// Helper: Click submit safely
function submitPCA() {
  cy.get("#submitButton").click({ force: true });
}

// Helper: Expect error message
function expectError(text) {
  cy.contains(text, { matchCase: false }).should("be.visible");
}

describe("Principal Component Analysis – Test Suite", () => {

  beforeEach(() => {
    cy.visit("https://www.portfoliovisualizer.com/principal-component-analysis", { timeout: 40000 });
    cy.wait(1500);
  });

  // -----------------------------
  // TC-01 — SUCCESS CASE
  // -----------------------------
  it("TC-01 — Valid tickers → PCA should run successfully", () => {
    fillPCA({
      tickers: "AAPL, MSFT, GOOGL",
      start: "01/01/2020",
      end: "12/31/2023",
      timePeriod: "Daily Returns",
      returnMatrix: "Correlation Matrix",
      normalize: "No"
    });

    submitPCA();

    cy.url().should("include", "principal-component-analysis#analysisResults");

    // PCA results visible

    //cy.screenshot("TC01-PCA-Success");
  });

  // -----------------------------
  // TC-02 — Tick ers required 
  // -----------------------------
  it("TC-02 — Empty tickers → Error", () => {
    fillPCA({
      tickers: "AAPL",
      start: "01/01/2020",
      end: "12/31/2023",
      timePeriod: "Monthly Returns",
      returnMatrix: "Covariance Matrix",
      normalize: "Yes"
    });
    cy.get("#symbols").clear(); // clear tickers
    submitPCA();

    expectError("At least two ticker symbols are required");
    //cy.screenshot("TC02-Ticker-Required");
  });

  // -----------------------------
  // TC-03 — End date before start date 
  // -----------------------------
  it("TC-03 — End date earlier than start → Error", () => {
    fillPCA({
      tickers: "AAPL MSFT",
      start: "01/01/2020",
      end: "01/01/2019",   // invalid
      timePeriod: "Daily Returns",
      returnMatrix: "Correlation Matrix",
      normalize: "No"
    });

    submitPCA();

    expectError("Start date must be before end date");
    //cy.screenshot("TC03-End-Before-Start");
  });

  // -----------------------------
  // TC-04 — Future dates 
  // -----------------------------
  it("TC-04 — Future dates → Error", () => {
    fillPCA({
      tickers: "AAPL MSFT",
      start: "01/01/2030",
      end: "12/31/2030",
      timePeriod: "Monthly Returns",
      returnMatrix: "Covariance Matrix",
      normalize: "Yes"
    });

    submitPCA();

    expectError("Start date must be before current date");
    //cy.screenshot("TC04-Future-Dates");
  });

  // -----------------------------
  // TC-05 — Invalid ticker 
  // -----------------------------
  it("TC-05 — Contains invalid ticker → Error", () => {
    fillPCA({
      tickers: "AAPL, INVALID, MSFT",
      start: "01/01/2020",
      end: "12/23/2023",
      timePeriod: "Monthly Returns",
      returnMatrix: "Covariance Matrix",
      normalize: "Yes"
    });

    submitPCA();

    expectError("No ticker found for symbol INVALID");
    //cy.screenshot("TC05-Invalid-Ticker");
  });

});
