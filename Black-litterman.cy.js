/// <reference types="cypress" />

describe('Black-Litterman Model – Full Test Suite', () => {

  beforeEach(() => {
    cy.visit("https://www.portfoliovisualizer.com/black-litterman-model");
    cy.wait(1200);

    // Remove blocking overlay if present
    cy.get('body').then($body => {
      if ($body.find('.back-drop-elm').length > 0) {
        cy.get('.back-drop-elm').invoke('remove');
      }
    });

    cy.clearCookies();
    cy.clearLocalStorage();
  });
  afterEach(function () {
    if (this.currentTest.state === "passed") {
      cy.screenshot(`${this.currentTest.title}-passed`);
    }
  });
  // Helper: set Portfolio Type
  const setProfileType = mode => cy.get('#mode').select(mode);

  // Helper: fill tickers
  const setTickers = (list) => {
    list.forEach((value, index) => {
      const n = index + 1;
      cy.get(`#symbol${n}`).clear().type(value, { force: true });
    });
  };

  // Helper: fill asset classes (visible text)
  const setAssetClasses = (list) => {
    list.forEach((value, index) => {
      const n = index + 1;
      cy.get(`#asset${n}`).select(value, { force: true });
    });
  };

  // Helper: fill allocations
  const setAlloc = (list) => {
    list.forEach((value, index) => {
      const n = index + 1;
      cy.get(`#allocation${n}_1`).clear().type(value.toString(), { force: true });
    });
  };

  // Helper: use equal weight option
  const equalWeight = () => {
    cy.get('#allocationOptionsButton1').click({ force: true });
    cy.contains('Equal Weight').click({ force: true });
  };

  // --------------------------------------------------
  // TC-01 — Tickers mode — valid data — success
  // --------------------------------------------------
  it('TC-01 – Valid tickers 50/50 → Success', () => {
    setProfileType("2"); // Tickers
    cy.get('#covariancePeriod').select("1");
    cy.get('#expectedReturn').clear().type("0.00000000000001");

    setTickers(["SPY", "SYRE"]);
    setAlloc([50, 50]);

    cy.get('#submitButton').click();
    cy.contains("Results").should("exist");
  });

  // --------------------------------------------------
  // TC-02 — Asset Classes — extreme values — success
  // --------------------------------------------------
  it('TC-02 – Asset classes with extreme Expected Return → Success', () => {
    setProfileType("1");
    cy.wait(1000);
    cy.get('#covariancePeriod').should('not.be.disabled');
    cy.get('#covariancePeriod').select("2");
    cy.get('#expectedReturn').clear().type("999.99999999999");

    setAssetClasses(["US Stock Market", "US Large Cap"]);
    setAlloc(["0.00000000000001", "99.99999999999"]);

    cy.get('#submitButton').click();
    cy.contains("Results").should("exist");
  });

  // --------------------------------------------------
  // TC-03 — Expected return = 0 → error
  // --------------------------------------------------
  it('TC-03 – Expected Return = 0 → Error', () => {
    cy.get('#expectedReturn').clear().type("0");
    cy.get('#submitButton').click();
    cy.contains("Expected annual return should be positive").should("exist");
  });

  // --------------------------------------------------
  // TC-04 — Expected return = 1000 → error
  // --------------------------------------------------
  it('TC-04 – Expected Return = 1000 → Error', () => {
    cy.get('#expectedReturn').clear().type("1000");
    cy.get('#submitButton').click();
    cy.contains("Expected annual return should be positive and less than 1000%").should("exist");
  });

  // --------------------------------------------------
  // TC-05 — Only Asset 1 filled → error
  // --------------------------------------------------
  it('TC-05 – Asset Classes: Only Asset 1 filled → Error', () => {
    setProfileType("1");

    setAssetClasses(["US Stock Market"]);
    setAlloc(["100"]);
    cy.get('#submitButton').click();

    cy.contains("At least two assets required").should("exist");
  });

  // --------------------------------------------------
  // TC-06 — Asset 1 blank, Asset 2 filled → error
  // --------------------------------------------------
  it('TC-06 – Asset 1 blank, Asset 2 filled → Error', () => {
    setProfileType("1");

    // Only asset2 set
    cy.get('#asset1').select(""); 
    setAssetClasses(["", "US Stock Market"]);
    setAlloc(["0", "100"]);

    cy.get('#submitButton').click();
    cy.contains("At least two assets required").should("exist");
  });

  // --------------------------------------------------
  // TC-07 — Tickers: Only 1 ticker entered → error
  // --------------------------------------------------
  it('TC-07 – Tickers: Only first ticker → Error', () => {
    setProfileType("2");

    setTickers(["SPY"]);
    setAlloc(["100"]);
    cy.get('#submitButton').click();

    cy.contains("At least two assets required").should("exist");
  });

  // --------------------------------------------------
  // TC-08 — Tickers: Only second ticker → error
  // --------------------------------------------------
  it('TC-08 – Tickers: Only second ticker → Error', () => {
    setProfileType("2");

    cy.get("#symbol2").clear().type("SPY", { force: true });
    setAlloc(["0", "100"]);
    cy.get('#submitButton').click();

    cy.contains("At least two assets required").should("exist");
  });

  // --------------------------------------------------
  // TC-09 — Duplicate tickers/assets → error
  // --------------------------------------------------
  it('TC-09 – Duplicate tickers → Error', () => {
    setProfileType("2");

    setTickers(["SPY", "SPY"]);
    setAlloc(["50", "50"]);
    cy.get('#submitButton').click();

    cy.contains("At least two assets required").should("exist");
  });

  // --------------------------------------------------
  // TC-10 — Allocation1 = -1 → error
  // --------------------------------------------------
  it('TC-10 – Allocation1 = -1 → Short position error', () => {
    setProfileType("2");
    setTickers(["SPY"]);
    setAlloc([-1]);
    cy.get('#submitButton').click();

    cy.contains("Short positions are not allowed").should("exist");
  });

  // --------------------------------------------------
  // TC-11 — Allocation1 = 101 → total > 100% → error
  // --------------------------------------------------
  it('TC-11 – Allocation1 = 101 → Total allocation error', () => {
    setProfileType("2");
    setTickers(["SPY"]);
    setAlloc([101]);
    cy.get('#submitButton').click();

    cy.contains("allocations should add up to 100%").should("exist");
  });

  // --------------------------------------------------
  // TC-12 — Allocation2 = -1 → error
  // --------------------------------------------------
  it('TC-12 – Allocation2 = -1 → Short position error', () => {
    setProfileType("2");
    setTickers(["SPY", "SYRE"]);
    setAlloc([50, -1]);
    cy.get('#submitButton').click();

    cy.contains("Short positions are not allowed").should("exist");
  });

  // --------------------------------------------------
  // TC-13 — Allocation2 = 101 → error
  // --------------------------------------------------
  it('TC-13 – Allocation2 = 101 → Total allocation error', () => {
    setProfileType("2");
    setTickers(["SPY", "SYRE"]);
    setAlloc([50, 101]);
    cy.get('#submitButton').click();

    cy.contains("allocations should add up to 100%").should("exist");
  });

  // --------------------------------------------------
  // TC-14 — Allocation3 = -1 → error
  // --------------------------------------------------
  it('TC-14 – Allocation3 = -1 → Short position error', () => {
    setProfileType("2");
    setTickers(["SPY", "SYRE", "AGG"]);
    setAlloc([50, 50, -1]);
    cy.get('#submitButton').click();

    cy.contains("Short positions are not allowed").should("exist");
  });

  // --------------------------------------------------
  // TC-15 — Allocation3 = 101 → error
  // --------------------------------------------------
  it('TC-15 – Allocation3 = 101 → Total allocation error', () => {
    setProfileType("2");
    setTickers(["SPY", "SYRE", "AGG"]);
    setAlloc([50, 50, 101]);
    cy.get('#submitButton').click();

    cy.contains("allocations should add up to 100%").should("exist");
  });

  // --------------------------------------------------
  // TC-16 — Total = 99% → error
  // --------------------------------------------------
  it('TC-16 – Total = 99% → Total allocation error', () => {
    setProfileType("2");
    setTickers(["SPY", "SYRE", "AGG"]);
    setAlloc([20, 30, 49]); // total = 99

    cy.get('#submitButton').click();
    cy.contains("allocations should add up to 100%").should("exist");
  });

});
