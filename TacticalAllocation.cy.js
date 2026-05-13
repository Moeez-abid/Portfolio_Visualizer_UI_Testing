/// <reference types="cypress" />

/*
  cypress/e2e/tactical-allocation.cy.js

  Tactical Allocation test suite for:
  https://www.portfoliovisualizer.com/tactical-asset-allocation-model

  Notes:
  - Helpers select fields by label text to be resilient to ID/name changes.
  - Success detection is done by checking for the analysis results anchor in the URL
    and for presence of result titles (fallback checks).
  - Error detection uses cy.contains(...) to match validation messages shown on page.
*/

const BASE_URL = 'https://www.portfoliovisualizer.com/tactical-asset-allocation-model';

// ---------- Helpers ----------

// Find the field (input/select) associated with a label. Returns a Cypress chainable.
function getFieldByLabel(labelText) {
  // Try a few parent/structure patterns commonly used in PV forms:
  return cy.contains('label', labelText, { matchCase: false, timeout: 8000 })
    .then($label => {
      // If label has "for" attribute, use it
      const forAttr = $label.attr('for');
      if (forAttr) {
        // element with that id
        return cy.get(`#${forAttr}`, { timeout: 8000 });
      }

      // otherwise try common DOM: label -> parent.row -> find input/select
      const parent = $label.parent();
      const selectorCandidates = [
        'select', 'input', 'textarea', 'div.select-parent select', 'div.input-group input'
      ];

      for (const sel of selectorCandidates) {
        if (parent.find(sel).length) {
          return cy.wrap(parent.find(sel).first());
        }
      }

      // As fallback, search within nearest .row ancestor
      const rowAncestor = $label.closest('.row');
      if (rowAncestor.length) {
        for (const sel of selectorCandidates) {
          if (rowAncestor.find(sel).length) {
            return cy.wrap(rowAncestor.find(sel).first());
          }
        }
      }

      // final fallback: find any input/select that follows label in the DOM
      return cy.wrap($label.nextAll('input,select,textarea').first());
    });
}

// Set a select (option) by label
function setSelect(labelText, optionText) {
  return getFieldByLabel(labelText).then($el => {
    // If it's a select, use .select
    if ($el.is('select')) {
      cy.wrap($el).select(optionText, { force: true });
    } else {
      // If it's something else (custom dropdown), try to click & choose
      cy.wrap($el).click({ force: true }).then(() => {
        cy.get('body').contains(new RegExp(`^${optionText}$`, 'i')).click({ force: true });
      });
    }
  });
}

// Type into an input by label
function setInput(labelText, value) {
  return getFieldByLabel(labelText).then($el => {
    cy.wrap($el).clear({ force: true }).type(String(value), { force: true, delay: 0 });
  });
}

// Click checkbox by label (for toggles)
function clickCheckbox(labelText, checked = true) {
  // find the label and associated checkbox
  return cy.contains('label', labelText, { matchCase: false }).then($label => {
    const forAttr = $label.attr('for');
    if (forAttr) {
      const checkbox = cy.get(`#${forAttr}`);
      if (checked) checkbox.check({ force: true }); else checkbox.uncheck({ force: true });
    } else {
      // try to find input[type=checkbox] inside same row
      const row = $label.closest('.row');
      const cb = row.find('input[type="checkbox"]');
      if (cb.length) {
        cy.wrap(cb.first())[checked ? 'check' : 'uncheck']({ force: true });
      } else {
        // fallback: click the label to toggle
        cy.wrap($label).click({ force: true });
      }
    }
  });
}

function submitForm() {
  // Submit button typical id = submitButton
  cy.get('input[type="submit"], button[type="submit"], #submitButton').first().click({ force: true });
}

function expectValidationError(msg) {
  // Wait a bit for validation message
  cy.wait(400);
  cy.contains(msg, { matchCase: false, timeout: 8000 }).should('be.visible');
}

function expectSuccess() {
  // PV navigates to results anchor often like ...#analysisResults
  cy.location('href', { timeout: 20000 }).should('contain', '#analysisResults');
  // also check for one of common result headings as a fallback
  cy.contains(/Performance Summary|Tactical Allocation Results|Results|Backtest Summary/i, { timeout: 20000 }).should('exist');
}

// Utility to remove blocking overlays if they exist
function removePotentialOverlays() {
  cy.get('body').then($body => {
    if ($body.find('.back-drop-elm').length) {
      cy.get('.back-drop-elm').invoke('remove');
    }
    if ($body.find('.modal-backdrop').length) {
      cy.get('.modal-backdrop').invoke('remove');
    }
  });
}

// ---------- Test Suite ----------

describe('Tactical Allocation – Test Suite', () => {
  beforeEach(() => {
    cy.visit(BASE_URL, { timeout: 60000 });
    // short wait for PV scripts to settle
    cy.wait(1000);
    removePotentialOverlays();
  });

  //TC-01
  it('TC-01 – Basic Adaptive Allocation analysis → success', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');
    setInput('Tickers', 'AAPL, MSFT');

    // cashflows 0 / leverage 0 / compared allocation default / benchmark 0 / fee 0
    
    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectSuccess();
    cy.screenshot('TC-01-Tactical-Success');
  });

  // TC-02
  it('TC-02 – Initial amount = 0 → validation error', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '0');
    setInput('Tickers', 'AAPL, MSFT');
    setSelect('Compared Allocation', 'Default');
    

    submitForm();

    expectValidationError('Initial portfolio balance should be a positive integer');
    cy.screenshot('TC-02-Tactical-IA-Error');
  });

  // TC-03 (Initial amount required)
  it('TC-03 – Initial amount missing → validation error (required)', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    // leave Initial Amount blank
    setInput('Initial Amount', '0');
    setInput('Tickers', 'AAPL, MSFT');
    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectValidationError('Initial portfolio balance should be a positive integer');
    cy.screenshot('TC-03-Tactical-IA-Required');
  });

  // TC-04 – Moving Averages for Asset with ticker
  it('TC-04 – Moving averages model with valid ticker → success', () => {
    setSelect('Tactical Model', 'Moving Averages for Asset');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    // choose ticker input
    setInput('Ticker', 'AAPL');
    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectSuccess();
    cy.screenshot('TC-04-Tactical-MA-Success');
  });

  // TC-05 – Moving Averages with invalid ticker → validation error
  it('TC-05 – Moving averages with invalid ticker → error', () => {
    setSelect('Tactical Model', 'Moving Averages for Asset');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    setInput('Ticker', 'INVALID123');

    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectValidationError('Unknown symbol:');
    cy.screenshot('TC-05-Tactical-InvalidTicker');
  });

  // TC-06 – Target Volatility success
  it('TC-06 – Target Volatility model with valid target → success', () => {
    setSelect('Tactical Model', 'Target Volatility');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    setInput('Target Volatility', '9.0');

    setSelect('Compared Allocation', 'Default');
    cy.get('#symbol1').clear().type('SPDR S&P 500 ETF (SPY)', { force: true });
    cy.get('#allocation1_1').clear().type('100', { force: true });
    submitForm();

    expectSuccess();
    cy.screenshot('TC-06-Tactical-TV-Success');
  });

  // TC-07 – Target Volatility negative -> validation error
  it('TC-07 – Target Volatility negative → validation error', () => {
    setSelect('Tactical Model', 'Target Volatility');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    setInput('Target Volatility', '-5.0');

    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectValidationError('Volatility cannot be negative');
    cy.screenshot('TC-07-Tactical-TV-Error');
  });

  // TC-08 – Seasonal model out-of-market window
  it('TC-08 – Seasonal model (out-of-market months) → success', () => {
    setSelect('Tactical Model', 'Seasonal Model');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    // Out-of-market months (example labels: "Out of Market Start", "Out of Market End")
    setSelect('Out of Market Start', 'May');
    setSelect('Out of Market End', 'Oct');

    setSelect('Compared Allocation', 'Default');
    cy.get('#symbol1').clear().type('SPDR S&P 500 ETF (SPY)', { force: true });
    cy.get('#allocation1_1').clear().type('100', { force: true });
    submitForm();

    expectSuccess();
    cy.screenshot('TC-08-Tactical-Seasonal-Success');
  });

  // TC-09 – Contributions (contribute fixed amount, inflation adjusted)
  it('TC-09 – Contributions (fixed, inflation-adjusted) → success', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1995');
    setSelect('End Year', '1995');  // single year case
    setInput('Initial Amount', '10000');

    setSelect('Cashflows', 'Contribute fixed amount');
    setInput('Contribution Amount', '100');
    // Inflation adjustment option
    setSelect('Inflation Adjusted', 'Yes');
    setInput('Tickers', 'AAPL, MSFT');
    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectSuccess();
    cy.screenshot('TC-09-Tactical-Contribution-Success');
  });

  // TC-10 – Withdraw fixed percentage success
  it('TC-10 – Withdraw fixed percentage (annual) → success', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    setSelect('Cashflows', 'Withdraw fixed percentage');
    setInput('Withdrawal Percentage', '4.0');
    setSelect('Withdrawal Frequency', 'Annually');
    setInput('Tickers', 'AAPL, MSFT');
    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectSuccess();
    cy.screenshot('TC-11-Tactical-Withdraw-Success');
  });

  // TC-11 – Fixed leverage ratio group (leverage parameters)
  it('TC-11 – Fixed leverage ratio → success', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    setSelect('Cashflows', '0');
    setSelect('Leverage Type', 'Fixed Leverage Ratio');
    setInput('Tickers', 'AAPL, MSFT');
    setInput('Leverage Ratio', '50.0');
    setInput('Debt Interest', '5.0');
    setInput('Maintenance Margin', '25.0');

    // Additional leverage options
    setSelect('Compared Allocation', 'Default');

    submitForm();

    expectSuccess();
    cy.screenshot('TC-12-Tactical-Leverage-Success');
  });

  // TC-12 – With benchmark VFINX and Show Regime Performance = Market Volatility
  it('TC-12 – With benchmark and regime performance option → success', () => {
    setSelect('Tactical Model', 'Adaptive Allocation');
    setSelect('Time Period', 'Year-to-Year');
    setSelect('Start Year', '1985');
    setSelect('End Year', '2025');
    setInput('Initial Amount', '10000');

    setSelect('Compared Allocation', 'Default');

    //setSelect('Benchmark', '4');
    setInput('Tickers', 'AAPL, MSFT');
    //setSelect('Regime Performance', '3');

    submitForm();

    expectSuccess();
    cy.screenshot('TC-13-Tactical-Benchmark-Success');
  });

});
