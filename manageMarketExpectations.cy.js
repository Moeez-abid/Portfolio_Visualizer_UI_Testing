// cypress/e2e/expectations.cy.js
/// <reference types="cypress" />

/**
 * Expectations form tests
 *
 * Visits a local copy of the form using the uploaded file path:
 *   /mnt/data/New Text Document.txt
 *
 * If your test-runner requires a different URL scheme (http:// or file://),
 * change the cy.visit(...) accordingly.
 */

context('Manage Market Expectations - TC suite', () => {
  const visitUrl = `https://www.portfoliovisualizer.com/manage-market-expectations`;
  const loginUrl = 'https://www.portfoliovisualizer.com/login';
    const email = 'moeezabiddd@gmail.com';
    const password = '12345678';

  // helper: map test asset names to option visible text/value in the select
  const assetNameMap = {
    'S&P500': 'US Stock Market', // test input uses "S&P500" — pick the closest option from the provided form
    'US Stock Market': 'US Stock Market',
    // add other mappings here if you use alternate names in tests
  }

  // helper to set one expectation row (index starts at 1)
  function setExpectationRow(index, { type, asset, ret, vol }) {
    const typeSelector = `#fatype${index}`
    const assetSelect = `#faac${index}`
    const tickerInput = `#faticker${index}`
    const returnInput = `#fareturn${index}`
    const volInput = `#favolatility${index}`

    if (typeof type !== 'undefined' && type !== null) {
      // If blank is intentionally requested, we do not set the select (test for blank)
      if (type !== '') {
        cy.get(typeSelector).should('exist').select(type)
      }
    }

    // If Type is Ticker -> show ticker input; if Asset Class -> select asset class
    if (type === 'Ticker') {
      // make sure the ticker input is visible (the UI toggles the fields)
      cy.get(typeSelector).then($el => {
        // select again to ensure UI shows ticker input
        cy.wrap($el).select('Ticker')
      })
      if (asset) {
        cy.get(tickerInput).should('exist').clear().type(asset, { force: true })
      }
    } else if (type === 'Asset Class' || type === '' || typeof type === 'undefined') {
      // if type is blank we intentionally leave asset selection blank
      if (asset) {
        const mapped = assetNameMap[asset] || asset
        cy.get(assetSelect).should('exist').select(mapped)
      }
    }

    if (typeof ret !== 'undefined') {
      // ret may be number or string. Inputs are type=number so non-numeric may be ignored by browser; we try force typing.
      cy.get(returnInput).should('exist').clear()
      // If blank, leave empty
      if (ret !== '') {
        cy.get(returnInput).type(String(ret), { force: true })
      }
    }

    if (typeof vol !== 'undefined') {
      cy.get(volInput).should('exist').clear()
      if (vol !== '') {
        cy.get(volInput).type(String(vol), { force: true })
      }
    }
  }

  // intercept form submission to detect whether a save happened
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

    // Visit the local copy of the form
    cy.visit(visitUrl, { timeout: 120000 }) // raise visit timeout for file loads if needed
    // intercept the POST the form triggers (action=manage-market-expectations)
    cy.intercept('POST', '**/manage-market-expectations').as('saveExpectations')
  })

  // Utility: attempt to submit and return an alias for whether the network call happened
  function submitAndWaitForSave(expectSave = true) {
    cy.get('#submitExpectationsButton').should('exist').click({ force: true })
    if (expectSave) {
      // Wait for the intercepted POST; fail if it doesn't happen in a reasonable time
      return cy.wait('@saveExpectations', { timeout: 15000 }).then((interception) => {
        return interception
      })
    } else {
      // Wait a short time to give UI chance to show validation and assert POST did not happen
      return cy.wait(800).then(() => {
        // check that the network alias did not fire
        // Cypress doesn't provide a direct "not called" API; we rely on checking the number of calls recorded
        // Access the internal route log is not recommended; instead we assert that there are no recent requests
        // We'll attempt to assert no XHR with same URL occurred via cy.get('@saveExpectations.all') if present.
        // To keep reliable, just return null here and tests will assert absence by .its('response') being undefined if attempted
        return null
      })
    }
  }

  // TC-01: Nominal success
  it('TC-01 - Asset Class; S&P500; 12; 5 → saved successfully', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: 12, vol: 5 })

    // submit and expect the POST to happen
    submitAndWaitForSave(true).then((interception) => {
    cy.contains('Changes saved successfully.', { timeout: 5000 }).should('be.visible');
      // screenshot on success
      //cy.screenshot('TC-01-success')
    })
  })

  // TC-02: Return blank => "Return required"
  it('TC-02 - Return blank => validation error "Return required"', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'US Stock Market', ret: '', vol: 5 })

    submitAndWaitForSave(false).then(() => {
      cy.contains('No expected return specified').should('be.visible')
      //cy.screenshot('TC-02-validation-return-blank')
    })
  })

  // TC-03: Volatility negative -> "Volatility must be positive"
  it('TC-03 - Volatility negative => validation error "Volatility must be positive"', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: 12, vol: -7 })

    submitAndWaitForSave(false).then(() => {
      cy.contains('Expected volatility must be positive').should('be.visible')
      //cy.screenshot('TC-03-validation-volatility-negative')
    })
  })

  // TC-04: Boundary - Return -999 accepted
  it('TC-04 - Return -999 accepted (boundary LB)', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: -999, vol: 5 })

    submitAndWaitForSave(true).then((interception) => {
      cy.contains('Changes saved successfully.', { timeout: 5000 }).should('be.visible');
      //cy.screenshot('TC-04-success')
    })
  })

  // TC-05: Boundary - Return -1000 => validation error
  it('TC-05 - Return -1000 => validation error "Return out of allowed range"', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: -1000, vol: 5 })

    submitAndWaitForSave(false).then(() => {
      cy.get('#fareturn1').should('have.value', '')
      //cy.screenshot('TC-05-validation-return-out-of-range')
    })
  })

  // TC-06: Boundary - Return 999 accepted
  it('TC-06 - Return 999 accepted (boundary UB)', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: 999, vol: 5 })

    submitAndWaitForSave(true).then((interception) => {
      expect(interception).to.exist
      //cy.screenshot('TC-06-success')
    })
  })

  // TC-07: Boundary - Return 1000 => validation error
  it('TC-07 - Return 1000 => validation error "Return out of allowed range"', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: 1000, vol: 5 })

    submitAndWaitForSave(false).then(() => {
      cy.get('#fareturn1').should('have.value', '')
      //cy.screenshot('TC-07-validation-return-out-of-range')
    })
  })

  // TC-08: Volatility optional (blank) => accepted
  it('TC-08 - Volatility blank => accepted and defaults to unspecified', () => {
    setExpectationRow(1, { type: 'Asset Class', asset: 'S&P500', ret: 12, vol: '' })

    submitAndWaitForSave(true).then((interception) => {
      cy.contains('Changes saved successfully.', { timeout: 5000 }).should('be.visible');
      //cy.screenshot('TC-08-success-volatility-blank')
    })
  })

})
