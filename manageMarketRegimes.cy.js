describe('Market Regime Form Tests', () => {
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

    // Navigate to the form page before each test
    cy.visit('https://www.portfoliovisualizer.com/manage-market-regimes'); // replace with your actual URL
    cy.get('#createRegimeButton').click(); // open the "Add Market Regime" form
  });
  afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });

  // TC-01: Baseline valid series
  it('TC-01: Baseline valid series', () => {
    cy.get('#name').type('Regime Alpha');
    cy.get('#description').type('Upswing regime');
    cy.get('#sourceSymbol').type('SPDR S&P 500 ETF (SPY)');

    cy.get('#submitButton').click();
    cy.contains('Market Regimes').should('exist');
  });

  // TC-02: Name blank
  it('TC-02: Name blank', () => {
    cy.get('#name').clear();
    cy.get('#description').type('Leading bull market');
    cy.get('#sourceSymbol').type('SPDR S&P 500 ETF (SPY)');
    cy.get('#submitButton').click();
    // Check error message for blank name
    cy.contains('Regime name not specified').should('be.visible');
  });
  // TC-03: same name regime exists
  it('TC-03: Same name regime exists', () => {
    cy.get('#name').type('Regime Alpha'); // assuming 'Regime Alpha' already exists
    cy.get('#description').type('Another description');
    cy.get('#sourceSymbol').type('SPDR S&P 500 ETF (SPY)');
    cy.get('#submitButton').click();

    // Check error message for duplicate name
    cy.contains('Another regime with the same name already exists').should('be.visible');
  });
  
});
