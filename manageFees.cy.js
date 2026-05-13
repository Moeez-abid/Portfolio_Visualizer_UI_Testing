/// <reference types="cypress" />

describe('Manage Fees – Fee Structure Form', () => {
  const baseUrl = 'https://www.portfoliovisualizer.com/manage-fees'; // adjust if different
  const loginUrl = 'https://www.portfoliovisualizer.com/login';
    const email = 'moeezabiddd@gmail.com';
    const password = '12345678';
  beforeEach(() => {
// Visit login page
        cy.visit(loginUrl);

        // Wait for login form
        cy.get('form#loginForm', { timeout: 10000 }).should('be.visible');

        // Login
        cy.get('input[name="email"], input[type="email"]').clear().type(email, { delay: 50 });
        cy.get('input[name="password"], input[type="password"]').clear().type(password, { delay: 50 });
        cy.get('button[type="submit"], input[type="submit"], button')
            .contains(/login/i)
            .click({ force: true });

        // Ensure login completed by checking header/nav
        cy.get('header, nav, #main-content', { timeout: 10000 }).should('be.visible');

    // Visit page that contains "Add fee" dialog trigger (adjust URL if needed)
    cy.visit(baseUrl);
    cy.wait(800);

    // Remove any overlay/backdrop that blocks interactions (site-specific)
    cy.get('body').then($body => {
      if ($body.find('.back-drop-elm').length) {
        cy.get('.back-drop-elm').invoke('remove');
      }
    });

    // Open Add dialog - adjust the selector/text to match your app
    // Common buttons: "Add", "Add Fee", "New Fee", etc.
    cy.get('#addFeeStructureButton').click({ force: true });

    // Clear inputs to start fresh
    cy.get('#name').clear();
    cy.get('#type').should('exist');
  });
  // afterEach(function () {
  //       if (this.currentTest.state === 'passed') {
  //           cy.screenshot(`${this.currentTest.title} - passed`);
  //       }
  //   });

  // helper to set Type and wait for changes
  const setType = (visibleText) => {
    cy.get('#type').should('not.be.disabled').select(visibleText, { force: true });
    // Wait short time for UI to show/hide dependent rows
    cy.wait(300);
  };

  const setPaymentSchedule = (visibleText) => {
    cy.get('#frequency').should('not.be.disabled').select(visibleText, { force: true });
  };

  const setFixedPercentage = (pct) => {
    cy.get('#percentage').should('be.visible').clear().type(pct.toString(), { force: true });
  };

  const setFixedAmount = (amt) => {
    cy.get('#amount').should('be.visible').clear().type(amt.toString(), { force: true });
  };

  const saveForm = () => {
    cy.get('#submitButton').should('exist').click({ force: true });
  };

  // Helper: assert success row exists in table (by name)
  const assertSavedInTable = (name) => {
    // Adjust selector to the actual table row area if known.
    // Using contains to find anywhere on page or in table.
    cy.contains(name, { timeout: 5000 }).should('exist');
  };

  // -----------------------------
  // TC-01: Inz; Fixed Percentage; 10; Annually -> saved, row appears
  // -----------------------------
  it('TC-01 - Create Fixed Percentage fee (Inz, 10%, Annually) -> saved', () => {
    const name = 'Inz';

    cy.get('#name').type(name, { force: true });
    setType('Fixed Percentage');   // visible text from HTML
    setFixedPercentage(10);
    setPaymentSchedule('Annually');

    saveForm();

    // expect either success toast or row in table with name
    assertSavedInTable(name);
  });

  // -----------------------------
  // TC-02: "" ; Fixed ; Monthly -> "Name required" validation
  // -----------------------------
  it('TC-02 - Blank name shows validation error', () => {
    // Leave name blank
    cy.get('#name').clear();

    setType('Fixed Percentage');    // type still chosen
    setFixedPercentage(1);
    setPaymentSchedule('Monthly');

    saveForm();

    // Expect validation message. Message text can vary; adjust if needed.
    cy.contains(/Name cannot be blank/i, { timeout: 3000 })
      .should('exist');
  });

  // -----------------------------
  // TC-03: Very long name (128 chars) -> saved
  // -----------------------------
  it('TC-03 - Long name (128 chars) saved successfully', () => {
    // build 128-char name (example using 'B')
    const longName = 'B'.repeat(128);

    cy.get('#name').clear().type(longName, { force: true });

    setType('Fixed Percentage');
    setFixedPercentage(2.5);
    setPaymentSchedule('Monthly');

    saveForm();

    assertSavedInTable(longName);
  });


  // -----------------------------
  // TC-04: Inz duplicate -> Error "Name already exists"
  // -----------------------------
  it('TC-04 - Duplicate name shows "Name already exists" error', () => {
    const name = 'Inz'; // assume TC-01 created this already

    // enter name that already exists
    cy.get('#name').clear().type(name, { force: true });

    setType('Fixed Percentage');
    setFixedPercentage(1);
    setPaymentSchedule('Annually');

    saveForm();

    // Expect duplicate-name error message
    cy.contains(/Another fee structure with the same name already exists/i, { timeout: 4000 }).should('exist');
  });

});
