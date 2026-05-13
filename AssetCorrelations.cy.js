/// <reference types="cypress" />

/**
 * cypress/e2e/asset-correlations.cy.js
 *
 * Asset Correlations test suite (TC-01 .. TC-09)
 */

describe('Asset Correlations - Test Suite', () => {
  const baseUrl = 'https://www.portfoliovisualizer.com/asset-correlations';

  beforeEach(() => {
    cy.visit(baseUrl, { timeout: 60000 });
    // small wait for scripts to load (PV pages can be a bit heavy)
    cy.wait(800);
    // remove any blocking overlays if present
    cy.get('body').then($body => {
      if ($body.find('.back-drop-elm').length) {
        cy.get('.back-drop-elm').invoke('remove');
      }
    });
  });

  // ---------- Helpers ----------

  function fillBase({ tickers = '', startDate = '', endDate = '' } = {}) {
    cy.get('#symbols', { timeout: 10000 }).clear({ force: true }).type(tickers, { force: true, delay: 0 });
    cy.get('#startDate').clear({ force: true }).type(startDate, { force: true, delay: 0 });
    cy.get('#endDate').clear({ force: true }).type(endDate, { force: true, delay: 0 });
  }

  function setCorrelationBasis(basis) {
    // basis: 'Daily Returns' | 'Monthly Returns' | 'Annual Returns'
    cy.get('#timePeriod').select(basis, { force: true });
    // call page JS to update visibility if exists
    cy.window().then(win => {
      if (typeof win.updateFormState === 'function') {
        win.updateFormState();
      }
    });
    // wait a bit for form to update
    cy.wait(200);
  }

  function setRollingPeriod({ basis, rollingDays, rollingMonths } = {}) {
    // If basis is Daily -> use tradingDays (visible sometimes under .norender)
    if (basis === 'Daily Returns') {
      // ensure tradingDays shows (page may show/hide it); try to show by calling updateFormState earlier
      cy.get('#tradingDays').should('exist').select(rollingDays, { force: true });
    } else {
      // use months select
      cy.get('#months').should('exist').select(rollingMonths, { force: true });
    }
  }

  function submitAndExpectSuccess() {
    cy.get('#submitButton').click({ force: true });
    // Wait for results anchor or results area
    cy.location('href', { timeout: 20000 }).should('contain', 'asset-correlations#analysisResults');
    // Also assert that a results area exists (chart/table)
    cy.get('body', { timeout: 20000 }).then($body => {
      if ($body.find('#analysisResults').length) {
        cy.get('#analysisResults').should('be.visible');
      } else if ($body.find('.pv-chart').length) {
        cy.get('.pv-chart').should('be.visible');
      } else {
        // fallback - look for correlation matrix table
        cy.contains(/Correlation matrix|Correlation Matrix|Correlation Table/i, { matchCase: false, timeout: 20000 }).should('exist');
      }
    });
  }

  function submitAndExpectError(expectedMessage) {
    cy.get('#submitButton').click({ force: true });
    // give time for validation message
    cy.wait(600);
    if (expectedMessage) {
      cy.contains(expectedMessage, { timeout: 8000, matchCase: false }).should('be.visible');
    } else {
      // just ensure we didn't navigate to results
      cy.location('href').should('not.contain', 'asset-correlations#analysisResults');
    }
  }

  function useLazyPortfolio(presetName) {
    // Some PV pages provide selectAssets helper accessible on window
    cy.window().then(win => {
      if (typeof win.selectAssets === 'function') {
        win.selectAssets('#symbols', presetName);
      } else {
        // fallback: type the preset name directly
        cy.get('#symbols').clear().type(presetName, { delay: 0 });
      }
    });
    cy.wait(200);
  }

  // ---------- Tests ----------

  it('TC-01 – Valid tickers, monthly + 36 months → success with default dates', () => {
    fillBase({ tickers: 'AAPL MSFT', startDate: '01/01/2023', endDate: '01/01/2023' });
    cy.get('#startDate').clear();
    cy.get('#endDate').clear();
    setCorrelationBasis('Monthly Returns');
    // monthly basis uses months select (36 months default is pre-selected)
    // ensure months select has 36 selected or select it explicitly
    cy.get('#months').select('36', { force: true });

    // submit and expect results
    submitAndExpectSuccess();

    cy.screenshot('TC-01-AssetCorr-Success');
  });

  it('TC-02 – Minimum 2 tickers required (only one ticker provided) → error', () => {
    fillBase({ tickers: 'AAPL', startDate: '01/01/2030', endDate: '01/01/2030' });
    cy.get('#startDate').clear();
    cy.get('#endDate').clear();
    setCorrelationBasis('Monthly Returns');
    cy.get('#months').select('36', { force: true });

    submitAndExpectError('At least two ticker symbols are required');

    cy.screenshot('TC-02-Min2Tickers-Error');
  });

  it('TC-03 – Empty tickers with Daily Returns (60 trading days) → "Tickers required" error', () => {
    fillBase({ tickers: 'AAPL', startDate: '01/01/2030', endDate: '01/01/2030' });
    cy.get('#symbols').clear();
    cy.get('#startDate').clear();
    cy.get('#endDate').clear();
    setCorrelationBasis('Daily Returns');
    // Daily: select tradingDays -> default 60 expected
    cy.get('#tradingDays').select('60', { force: true });

    submitAndExpectError('At least two ticker symbols are required');

    cy.screenshot('TC-03-TickersRequired-Error');
  });

  it('TC-04 – Invalid ticker symbols -> error', () => {
    fillBase({ tickers: 'INVALID123, INVALID456', startDate: '01/01/2030', endDate: '01/01/2030' });
    cy.get('#startDate').clear();
    cy.get('#endDate').clear();
    setCorrelationBasis('Annual Returns');
    // For annual basis months control may remain; not needed for this test
    submitAndExpectError('Unknown symbol:');

    cy.screenshot('TC-04-InvalidTickers-Error');
  });

  it('TC-05 – Future dates not allowed -> error', () => {
    // Use future year 2030 as test
    fillBase({ tickers: 'AAPL, MSFT, GOOGL', startDate: '01/01/2030', endDate: '12/31/2031' });
    setCorrelationBasis('Monthly Returns');
    cy.get('#months').select('36', { force: true });

    submitAndExpectError('Start date must be before end date');

    cy.screenshot('TC-05-FutureDates-Error');
  });

  it('TC-06 – End date before start date -> error', () => {
    fillBase({ tickers: 'AAPL, MSFT', startDate: '01/01/2023', endDate: '01/01/2022' });
    setCorrelationBasis('Daily Returns');
    cy.get('#tradingDays').select('60', { force: true });

    submitAndExpectError('Start date must be before end date');

    cy.screenshot('TC-06-EndBeforeStart-Error');
  });

  it('TC-07 – Date before earliest available -> error', () => {
    // Use earlier-than-available start: spec says [earliest-1] - choose a very early date (e.g., 01/01/1800)
    fillBase({ tickers: 'AAPL, MSFT, GOOGL', startDate: '01/01/900', endDate: '12/31/2023' });
    setCorrelationBasis('Monthly Returns');
    cy.get('#months').select('36', { force: true });

    submitAndExpectError('Invalid field value for field "startDate".');

    cy.screenshot('TC-07-DateBeforeAvailable-Error');
  });

  it('TC-08 – Use preset portfolio "Stocks/Bonds (60/40)" -> success with 60 months rolling', () => {
    // Use lazy portfolio helper if available
    useLazyPortfolio('Stocks/Bonds (60/40)');

    // Dates: explicit
    fillBase({ tickers: 'VTI BND', startDate: '01/01/2020', endDate: '12/31/2023' });
    setCorrelationBasis('Monthly Returns');
    // set to 60 months
    cy.get('#months').select('60', { force: true });

    submitAndExpectSuccess();

    cy.screenshot('TC-08-PresetPortfolio-Success');
  });

  it('TC-09 – Invalid ticker among valid ones -> error', () => {
    fillBase({ tickers: 'AAPL, INVALID, MSFT', startDate: '01/01/2020', endDate: '12/31/2023' });
    setCorrelationBasis('Annual Returns');
    // for annual returns, ensure months select does not interfere
    cy.get('#months').select('12', { force: true });

    submitAndExpectError('Unknown symbol:');

    cy.screenshot('TC-09-InvalidTickerInList-Error');
  });

});
