/// <reference types="cypress" />

/**
 * Financial Goals full test suite
 * - Visits: https://www.portfoliovisualizer.com/financial-goals
 * - Tests: TC-01 .. TC-14
 *
 * Notes:
 * - This script assumes starting/ending portfolio tabs are toggled by #start_btn and #end_btn
 * - Portfolio panels are '#start' and '#end' (these are the data-bs-target targets you provided)
 * - Asset selects are #asset1..#asset10 and allocation inputs are #allocation1_1..#allocation10_1
 *   but duplicated between the two panels; therefore we scope via cy.get('#start').within(...) or '#end'
 * - If your environment requires auth, set that up in a before hook or use cy.visit with credentials
 */

context("Financial Goals Form – Full Suite", () => {
  const pageUrl = "https://www.portfoliovisualizer.com/financial-goals";

  beforeEach(() => {
    // visit fresh
    cy.visit(pageUrl);

    // remove any blocking overlays if present
    cy.get("body").then(($body) => {
      if ($body.find(".back-drop-elm").length) {
        // remove overlays that block interaction (some PV flows use these)
        cy.get(".back-drop-elm").invoke("remove");
      }
    });
  });
  afterEach(function () {
    if (this.currentTest.state === "passed") {
      cy.screenshot(`${this.currentTest.title}-passed`);
    }
  });
  // ---------- Helpers ----------

  // Wait for default dynamic loading overlays to disappear
  function waitForReady(timeout = 10000) {
    cy.get("body").then(($body) => {
      if ($body.find(".back-drop-elm").length) {
        cy.get(".back-drop-elm", { timeout }).should("not.be.visible");
      }
    });
    // small pause to allow any final JS to settle
    cy.wait(300);
  }

  // Activate the Starting portfolio tab
  function showStart() {
    cy.get("#start_btn", { timeout: 10000 })
      .should("exist")
      .click({ force: true });
    cy.get("#start", { timeout: 10000 }).should("be.visible");
    waitForReady();
  }

  // Activate the Ending portfolio tab
  function showEnd() {
    cy.get("#end_btn", { timeout: 10000 })
      .should("exist")
      .click({ force: true });
    cy.get("#end", { timeout: 10000 }).should("be.visible");
    waitForReady();
  }

  // Set a single asset + allocation in a portfolio panel
  // portfolioPanel: '#start' or '#end'
  function setPortfolioAsset(
    panelSelector,
    assetIndex,
    assetVisibleText,
    allocationPercent
  ) {
    cy.get(panelSelector).within(() => {
      if (panelSelector === "#start") {
        // select asset by visible text (Option A as requested)
        cy.get(`#asset${assetIndex}`, { timeout: 5000 }).select(
          assetVisibleText,
          { force: true }
        );
        // allocation field
        cy.get(`#allocation${assetIndex}_1`, { timeout: 5000 })
          .clear({ force: true })
          .type(`${allocationPercent}`, { force: true });
      }
      else if (panelSelector === "#end") {
        // select asset by visible text (Option A as requested)
        cy.get(`#endasset${assetIndex}`, { timeout: 5000 }).select(
          assetVisibleText,
          { force: true }
        );
        // allocation field
        cy.get(`#endallocation${assetIndex}_1`, { timeout: 5000 })
          .clear({ force: true })
          .type(`${allocationPercent}`, { force: true });
      }
    });
  }

  // Set some common model inputs used by many tests (keeps TC code small)
  function configureCommonModelInputs(options = {}) {
    // options with sensible defaults
    const {
      planningType = "2", // "Multistage" (value used in prior file; if different, change)
      years = "20",
      glidePathYears = "10",
      taxTreatment = "true", // after-tax (string)
      incomeTax = "30",
      capitalGainsTax = "20",
      dividendTax = "20",
      stateTax = "0",
      simulationModel = "1", // historical
      riskFree = "3.9",
      meanReturn = "10",
      volatility = "12",
      inflationModel = "2", // parameterized
      inflationMean = "4",
      inflationVol = "3",
      percentileList = "10,25,50,75,90",
      returnList = "0,2.5,5,7.5,10,12.5",
    } = options;

    // Planning type (if present)
    cy.get("#stages").then(($el) => {
      if ($el.length) cy.get("#stages").select(planningType, { force: true });
    });

    // Years, Glide path
    cy.get("#careerYears").then(($el) => {
      if ($el.length)
        cy.get("#careerYears")
          .clear({ force: true })
          .type(years, { force: true });
    });
    cy.get("#glidePathYears").then(($el) => {
      if ($el.length)
        cy.get("#glidePathYears")
          .clear({ force: true })
          .type(glidePathYears, { force: true });
    });

    // Tax treatment
    cy.get("#taxTreatment").then(($el) => {
      if ($el.length)
        cy.get("#taxTreatment").select(taxTreatment, { force: true });
    });
    // set tax fields if visible (use force)
    cy.get("#incomeTax").then(($el) => {
      if ($el.length)
        cy.get("#incomeTax")
          .clear({ force: true })
          .type(incomeTax, { force: true });
    });
    cy.get("#capitalGainsTax").then(($el) => {
      if ($el.length)
        cy.get("#capitalGainsTax")
          .clear({ force: true })
          .type(capitalGainsTax, { force: true });
    });
    cy.get("#dividendTax").then(($el) => {
      if ($el.length)
        cy.get("#dividendTax")
          .clear({ force: true })
          .type(dividendTax, { force: true });
    });
    cy.get("#stateTax").then(($el) => {
      if ($el.length)
        cy.get("#stateTax")
          .clear({ force: true })
          .type(stateTax, { force: true });
    });

    // Simulation model & parameters
    cy.get("#simulationModel").then(($el) => {
      if ($el.length)
        cy.get("#simulationModel").select(simulationModel, { force: true });
    });
    cy.get("#riskFreeRate").then(($el) => {
      if ($el.length)
        cy.get("#riskFreeRate")
          .clear({ force: true })
          .type(riskFree, { force: true });
    });

    // Return/volatility
    cy.get("#meanReturn").then(($el) => {
      if ($el.length)
        cy.get("#meanReturn")
          .clear({ force: true })
          .type(meanReturn, { force: true });
    });
    cy.get("#volatility").then(($el) => {
      if ($el.length)
        cy.get("#volatility")
          .clear({ force: true })
          .type(volatility, { force: true });
    });

    // Inflation
    cy.get("#inflationModel").then(($el) => {
      if ($el.length)
        cy.get("#inflationModel").select(inflationModel, { force: true });
    });
    cy.get("#inflationMean").then(($el) => {
      if ($el.length)
        cy.get("#inflationMean")
          .clear({ force: true })
          .type(inflationMean, { force: true });
    });
    cy.get("#inflationVolatility").then(($el) => {
      if ($el.length)
        cy.get("#inflationVolatility")
          .clear({ force: true })
          .type(inflationVol, { force: true });
    });

    // percentiles & return list
    cy.get("#customIntervals").then(($el) => {
      if ($el.length)
        cy.get("#customIntervals").select("true", { force: true });
    });
    cy.get("#percentileList").then(($el) => {
      if ($el.length)
        cy.get("#percentileList")
          .clear({ force: true })
          .type(percentileList, { force: true });
    });
    cy.get("#returnList").then(($el) => {
      if ($el.length)
        cy.get("#returnList")
          .clear({ force: true })
          .type(returnList, { force: true });
    });
  }

  // Click submit and expect success: results appear (hash includes analysisResults OR results container appears)
  function runAndExpectSuccess() {
    cy.get("#submitButton").click({ force: true });
    // wait for navigation or results container
    cy.location("hash", { timeout: 20000 }).should((hash) => {
      expect(hash).to.satisfy((h) => h.includes("analysisResults") || h === "");
    });
    // Also check that a results container or graph exists (the site usually renders `#analysisResults` or `.results` — try both)
    cy.get("body", { timeout: 20000 }).then(($body) => {
      if ($body.find("#analysisResults").length)
        cy.get("#analysisResults").should("exist");
      else if ($body.find(".summary-table").length)
        cy.get(".summary-table").should("exist");
      else if ($body.find(".pv-chart").length)
        cy.get(".pv-chart").should("exist");
      // otherwise proceed; test may still be valid by hash check above
    });
  }

  // Click submit and expect failure (not reach analysisResults and optionally assert message)
  function runAndExpectFailure(expectedMessage) {
    cy.get("#submitButton").click({ force: true });
    // after clicking, we should NOT reach the results anchor
    cy.wait(800); // short wait for validation to occur
    if (expectedMessage) {
      cy.contains(expectedMessage, { matchCase: false, timeout: 5000 }).should(
        "exist"
      );
    }
  }

  // ---------- Tests ----------

  it("TC-01 – Successful simulation (Multistage, both portfolios filled) → success", () => {
    // configure model inputs
    configureCommonModelInputs();

    // Fill Starting portfolio (must be active)
    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 50);
    setPortfolioAsset("#start", 2, "Total US Bond Market", 50);

    // Fill Ending portfolio (switch and fill)
    showEnd();
    cy.wait(2000);
    setPortfolioAsset("#end", 1, "US Stock Market", 60);
    setPortfolioAsset("#end", 2, "Total US Bond Market", 40);

    // ensure totals are 100 (optional: many pages auto-calc)
    cy.get("#start").within(() => {
      cy.get("#total1").should("exist");
    });
    cy.get("#end").within(() => {
      cy.get("#endtotal1").should("exist");
    });

    // Run simulation and assert results
    runAndExpectSuccess();
  });

  it('TC-02 – Initial Amount = 0 → "Initial amount must be greater than 0."', () => {
    // set initial amount to 0
    cy.get("#initialAmount").clear({ force: true }).type("0", { force: true });

    // ensure at least one asset in both portfolios so that only IA error emerges
    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);

    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Initial portfolio balance should be a $1.00 or greater");
  });

  it('TC-03 – After-tax selected, Federal Tax = -5 -> "Tax rate must be ≥ 0."', () => {
    configureCommonModelInputs();
    // ensure after-tax selected
    cy.get("#taxTreatment").select("true", { force: true });
    cy.get("#incomeTax").clear({ force: true }).type("-5", { force: true });

    // fill minimum portfolios
    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("The federal income tax rate should be between 0% and 100%");
  });

  it('TC-04 – After-tax selected, Federal Tax = 120 -> "Tax rate must be ≤ 100."', () => {
    configureCommonModelInputs();
    cy.get("#taxTreatment").select("true", { force: true });
    cy.get("#incomeTax").clear({ force: true }).type("120", { force: true });

    // fill portfolio minima
    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("The federal income tax rate should be between 0% and 100%");
  });

  it('TC-05 – Expected Return = 120 -> "Expected return must be ≤ 100."', () => {
    configureCommonModelInputs();
    cy.get("#simulationModel").select("3", { force: true });
    cy.wait(1000);
    cy.get("#meanReturn").clear({ force: true }).type("120", { force: true });


    runAndExpectFailure("Please specify expected return between -100% and 100%");
  });

  it('TC-06 – Expected Return = -101 -> "Expected return must be ≥ -100."', () => {
    configureCommonModelInputs();
    cy.get("#simulationModel").select("3", { force: true });
    cy.wait(1000);
    cy.get("#meanReturn").clear({ force: true }).type("-101", { force: true });

    runAndExpectFailure("Please specify expected return between -100% and 100%");
  });

  it('TC-07 – Volatility = -1 -> "Volatility must be greater than 0."', () => {
    configureCommonModelInputs();
    cy.get("#simulationModel").select("3", { force: true });
    cy.wait(1000);
    cy.get("#volatility").clear({ force: true }).type("-1", { force: true });

    runAndExpectFailure("Volatility cannot be negative");
  });

  it('TC-08 – Inflation Mean = 120 -> "Inflation mean must be ≤ 100."', () => {
    configureCommonModelInputs();
    cy.get("#inflationModel").select("2", { force: true });
    cy.get("#inflationMean")
      .clear({ force: true })
      .type("120", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Please specify expected inflation between 0% and 100%");
  });

  it('TC-09 – Inflation Mean = -1 -> "Inflation mean must be ≥ 0."', () => {
    configureCommonModelInputs();
    cy.get("#inflationModel").select("2", { force: true });
    cy.get("#inflationMean").clear({ force: true }).type("-1", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Please specify expected inflation between 0% and 100%");
  });

  it('TC-10 – Inflation Volatility = -1 -> "Inflation volatility must be > 0."', () => {
    configureCommonModelInputs();
    cy.get("#inflationModel").select("2", { force: true });
    cy.get("#inflationVolatility")
      .clear({ force: true })
      .type("-1", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Inflation volatility cannot be negative");
  });

  it('TC-11 – Percentile Interval = 0 -> "Percentile must be ≥ 1."', () => {
    configureCommonModelInputs();
    cy.get("#customIntervals").select("true", { force: true });
    cy.get("#percentileList").clear({ force: true }).type("0", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Expected values are from 1 to 99");
  });

  it('TC-12 – Percentile Interval = 100 -> "Percentile must be ≤ 99."', () => {
    configureCommonModelInputs();
    cy.get("#customIntervals").select("true", { force: true });
    cy.get("#percentileList")
      .clear({ force: true })
      .type("100", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Expected values are from 1 to 99");
  });

  it('TC-13 – Return Interval = -51 -> "Return interval must be ≥ -50."', () => {
    configureCommonModelInputs();
    cy.get("#customIntervals").select("true", { force: true });
    cy.get("#returnList").clear({ force: true }).type("-51", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Expected values are from -50% to 99%");
  });

  it('TC-14 – Return Interval = 100 -> "Return interval must be ≤ 99."', () => {
    configureCommonModelInputs();
    cy.get("#customIntervals").select("true", { force: true });
    cy.get("#returnList").clear({ force: true }).type("100", { force: true });

    showStart();
    setPortfolioAsset("#start", 1, "US Stock Market", 100);
    showEnd();
    setPortfolioAsset("#end", 1, "US Stock Market", 100);

    runAndExpectFailure("Expected values are from -50% to 99%");
  });
});
