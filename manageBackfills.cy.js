/// <reference types="cypress" />

describe('Backfills Form Test Suite', () => {
    const loginUrl = 'https://www.portfoliovisualizer.com/login';
    const backfillsUrl = 'https://www.portfoliovisualizer.com/manage-backfills';
    const email = 'moeezabiddd@gmail.com';
    const password = '12345678';

    beforeEach(() => {
        // Visit login page
        cy.visit(loginUrl);

        // Wait for the form to appear
        cy.get('form', { timeout: 10000 }).should('be.visible');

        // Perform login
        cy.get('input[name="email"], input[type="email"]')
            .type(email, { delay: 50 });
        cy.get('input[name="password"], input[type="password"]')
            .type(password, { delay: 50 });
        cy.get('button[type="submit"], input[type="submit"], button')
            .contains(/login/i)
            .click({ force: true });

        // Ensure login completed by checking page content instead of URL
        cy.get('header, nav, #main-content', { timeout: 10000 })
            .should('be.visible');

        // Navigate to Backfills page
        cy.visit(backfillsUrl);
        cy.get('#backfillOldestShareClass', { timeout: 10000 }).should('be.visible');
    });

    // afterEach(function () {
    //     if (this.currentTest.state === 'passed') {
    //         cy.screenshot(`${this.currentTest.title} - passed`);
    //     }
    // });

    it('TC-01: Valid minimal config', () => {
        cy.get('#backfillOldestShareClass').select('No');
        cy.get('#bfticker1').type('AAPL');
        cy.get('#bfproxy1').type('IVV');
        cy.get('#submitBackfillsButton').click();
        cy.contains('Changes saved successfully.').should('be.visible');
    });

    it('TC-02: Asset Ticker blank', () => {
        cy.get('#backfillOldestShareClass').select('No');
        cy.get('#bfticker1').clear();
        cy.get('#bfproxy1').type('IVV');
        cy.get('#submitBackfillsButton').click();
        cy.contains('No asset specified for mapping on row 1').should('be.visible');
    });

    it('TC-03: Backfill Ticker blank', () => {
        cy.get('#backfillOldestShareClass').select('No');
        cy.get('#bfticker1').type('AAPL');
        cy.get('#bfproxy1').clear();
        cy.get('#submitBackfillsButton').click();
        cy.contains('Invalid backfill symbol for asset on row 1').should('be.visible');
    });

    it('TC-04: Multiple valid rows', () => {
        cy.get('#addbackfill').click();

        // Row 1
        cy.get('#backfillOldestShareClass').select('No');
        cy.get('#bfticker1').type('MSFT');
        cy.get('#bfproxy1').type('SPY');

        // Row 2
        cy.get('#bfticker2').type('AAPL');
        cy.get('#bfproxy2').type('IVV');

        cy.get('#submitBackfillsButton').click();
        cy.contains('Changes saved successfully.').should('be.visible');
    });

    it('TC-05: Asset/Backfill pair same', () => {
        cy.get('#backfillOldestShareClass').select('Yes');
        cy.get('#bfticker1').type('IVV');
        cy.get('#bfproxy1').type('IVV');
        cy.get('#submitBackfillsButton').click();
        cy.contains('Changes saved successfully.').should('be.visible'); // May allow save
    });

    it('TC-06: Asset Symbol Over Length', () => {
        const longSymbol = 'A'.repeat(21); // More than 20 chars
        cy.get('#backfillOldestShareClass').select('Yes');

        cy.get('#bfticker1').clear().type(longSymbol, { delay: 50 }).blur();
        cy.get('#bfproxy1').clear().type('IVV', { delay: 50 }).blur();

        cy.get('#submitBackfillsButton').click();
        cy.contains('Invalid ticker symbol for asset on row 1', { timeout: 5000 })
            .should('be.visible');
    });

    it('TC-07: Backfill Symbol over length', () => {
        const longSymbol = 'B'.repeat(21); // More than 20 chars
        cy.get('#backfillOldestShareClass').select('Yes');

        cy.get('#bfticker1').clear().type('IVV', { delay: 50 }).blur();
        cy.get('#bfproxy1').clear().type(longSymbol, { delay: 50 }).blur();

        cy.get('#submitBackfillsButton').click();
        cy.contains('Invalid backfill symbol for asset on row 1', { timeout: 5000 })
            .should('be.visible');
    });

});
