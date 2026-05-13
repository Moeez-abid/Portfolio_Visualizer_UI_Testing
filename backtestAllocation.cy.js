// cypress/e2e/backtest.cy.js
/// <reference types="cypress" />

context("Backtest Portfolio – Test Suite", () => {
  const parentUrl =
    "https://www.portfoliovisualizer.com/backtest-asset-class-allocation";

  beforeEach(() => {
    cy.visit(parentUrl);

    cy.contains("button", "Edit Portfolio").click();

    // Remove blocking backdrop
    cy.window().then((win) => {
      const backdrop = win.document.querySelector(".back-drop-elm");
      if (backdrop) {
        backdrop.remove(); // 🔥 removes overlay entirely
      }
    });

    // Now wait for the form
    cy.get("#custom-data-panel", { timeout: 10000 }).should("be.visible");
  });

  afterEach(function () {
    if (this.currentTest.state === "passed") {
      cy.screenshot(`${this.currentTest.title}-passed`);
    }
  });
  // helper to click Run/Submit
  const clickRun = () => {
    cy.get("#submitButton").click();
  };

  // helper for results present
  const assertResultsGenerated = () => {
    cy.get("#analysisResults", { timeout: 20000 })
      .should("exist")
      .and("be.visible");
  };

  it("TC-01: Custom Portfolio, equal allocation → results", () => {
    cy.get("#portfolioNames").select("true");
    cy.get("#portfolioName1").clear().type("Portfolio 1");
    cy.get("#portfolioName2").clear();
    cy.get("#portfolioName3").clear();

    cy.get("#benchmark").select("-1");
    cy.get("#benchmarkSymbol").clear().type("SPY");

    cy.get("#allocationOptionsButton1").click();
    cy.contains(".dropdown-item", /Equal Weight/i).click();

    cy.get("#asset1").select("TotalStockMarket");
    cy.get("#asset2").select("TotalBond");

    cy.get("#allocation1_1").clear().type("50");
    cy.get("#allocation2_1").clear().type("50");
    cy.get("#total1").should("have.value", "100");

    clickRun();
    assertResultsGenerated();
  });

  it("TC-02: Default Portfolio, 0%/100% allocation → results", () => {
    cy.get("#portfolioNames").select("false");

    cy.get("#benchmark").select("");
    cy.get("#asset1").select("TotalStockMarket");
    cy.get("#asset2").select("TotalBond");
    cy.get("#asset3").select("TotalBond");

    cy.get("#allocation1_1").clear().type("100");
    cy.get("#allocation2_1").clear().type("0");
    cy.get("#allocation3_1").clear().type("0");
    cy.get("#total1").should("have.value", "100");

    clickRun();
    assertResultsGenerated();
  });

  it("TC-03: Unknown benchmark ticker → error", () => {
    cy.get("#benchmark").select("-1");
    cy.get("#benchmarkSymbol").clear().type("SP");

    clickRun();
    cy.contains("Unknown ticker symbol").should("exist");
  });

  it("TC-04: Missing asset selected → asset missing error", () => {
    cy.get("#asset1").select("");
    cy.get("#allocation1_1").clear().type("50");

    clickRun();
    cy.contains("Asset missing for the given allocation").should("exist");
  });

  it("TC-05: Negative allocation value → short positions not allowed", () => {
    cy.get("#asset1").select("TotalStockMarket");
    cy.get("#asset2").select("TotalBond");
    cy.get("#asset3").select("TotalBond");
    cy.get("#allocation1_1").clear().type("-1");
    cy.get("#allocation2_1").clear().type("99");
    cy.get("#allocation3_1").clear().type("2");

    clickRun();
    cy.contains("Short positions are not allowed").should("exist");
  });

  it("TC-06: Allocation exceeding 100 → validation error", () => {
    cy.get("#asset1").select("TotalStockMarket");
    cy.get("#allocation1_1").clear().type("101");

    clickRun();
    cy.contains(
      "Please verify the portfolio allocation amounts for portfolio"
    ).should("exist");
  });

  it("TC-07: Negative allocation on asset 2 → short positions error", () => {
    cy.get("#asset2").select("TotalBond");
    cy.get("#allocation2_1").clear().type("-1");

    clickRun();
    cy.contains("Short positions are not allowed").should("exist");
  });

  it("TC-08: Allocation on asset 2 over 100 → validation error", () => {
    cy.get("#asset2").select("TotalBond");
    cy.get("#allocation2_1").clear().type("101");

    clickRun();
    cy.contains(
      "Please verify the portfolio allocation amounts for portfolio"
    ).should("exist");
  });

  it("TC-09: Totals at 99% → total validation error", () => {
    cy.get("#asset1").select("TotalStockMarket");
    cy.get("#asset2").select("TotalBond");
    cy.get("#asset3").select("TotalBond");
    cy.get("#allocation1_1").clear().type("20");
    cy.get("#allocation2_1").clear().type("30");
    cy.get("#allocation3_1").clear().type("49");

    clickRun();
    cy.contains("The allocations should add up to 100%").should("exist");
  });
});
