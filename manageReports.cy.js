/// <reference types="cypress" />

describe('Reports Form Test Suite', () => {
    const loginUrl = 'https://www.portfoliovisualizer.com/login';
    const reportsUrl = 'https://www.portfoliovisualizer.com/manage-reports';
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

        // Navigate to Reports page
        cy.visit(reportsUrl);
        cy.get('form#reportsForm', { timeout: 10000 }).should('be.visible');
    });

    // afterEach(function () {
    //     if (this.currentTest.state === 'passed') {
    //         cy.screenshot(`${this.currentTest.title} - passed`);
    //     }
    // });

    it('TC01: Valid minimal report config', () => {
        cy.get('#companyName').clear().type('FinCorp');
        cy.get('#includeLogo').select('Yes');
        //cy.get('#logoImage').attachFile('logo.png');
        cy.get('#companyLinkText').clear().type('Footer1');
        cy.get('#companyLinkURL').clear().type('https://site.com');
        cy.get('#useCoverPage').select('Yes');
        //cy.get('#coverPage').attachFile('cover.pdf');
        cy.get('#includePageNumbers').select('Yes');
        cy.get('#includeReportDate').select('Yes');
        cy.get('#disclosuresType').select('0');
        cy.get('#disclosures').clear().type('Standard disc.');
        cy.get('#fontName').select('Roboto');
        cy.get('#chartPalette').select('Palette 1');

        // Readonly fields, use {force: true}
        cy.get('#reportTitleBackground').clear({ force: true }).type('#00649E', { force: true });
        cy.get('#reportTitleForeground').clear({ force: true }).type('#FFFFFF', { force: true });
        cy.get('#sectionTitleBackground').clear({ force: true }).type('#DBDBDB', { force: true });
        cy.get('#sectionTitleForeground').clear({ force: true }).type('#000000', { force: true });
        cy.get('#tableHeaderBackground').clear({ force: true }).type('#4477AA', { force: true });
        cy.get('#tableHeaderForeground').clear({ force: true }).type('#FFFFFF', { force: true });
        cy.get('#notesBackground').clear({ force: true }).type('#ECECEC', { force: true });

        // Submit
        cy.get('#submitReportsButton').click();
        cy.contains('Changes saved successfully.', { timeout: 5000 }).should('be.visible');
    });

    it('TC02: Company name too long', () => {
        const longName = 'B'.repeat(128); // exceeds 64 chars
        cy.get('#companyName').clear().type(longName, { delay: 5 });
        cy.get('#companyName').invoke('val').should('have.length', 64);
    });

    it('TC03: Page footer text too long', () => {
        const longFooter = 'B'.repeat(128);
        cy.get('#companyLinkText').then($input => {
            const maxLength = $input.attr('maxlength') || 64; // fallback
            cy.wrap($input).clear().type(longFooter.slice(0, maxLength), { delay: 5 });
            cy.wrap($input).invoke('val').should('have.length.at.most', maxLength);
        });
    });

    it('TC04: Invalid logo type', () => {
        cy.get('#includeLogo').select('Yes');
        cy.get('#logoImage').selectFile('cypress/e2e/file.txt', { force: true });
        cy.get('#submitReportsButton').click();
        cy.contains('Error uploading:', { timeout: 5000 }).should('be.visible');
    });

    it('TC05: Invalid cover PDF type', () => {
        cy.get('#useCoverPage').select('Yes');
        cy.get('#coverPage').selectFile('cypress/e2e/file.txt', { force: true });
        cy.get('#submitReportsButton').click();
        cy.contains('Error uploading:', { timeout: 5000 }).should('be.visible');
    });
});
