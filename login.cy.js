describe('Login Page Test Cases', () => {

  beforeEach(() => {
    cy.visit('https://www.portfoliovisualizer.com/login');
  });

  // afterEach(function () {
  //   if (this.currentTest.state === 'passed') {
  //     cy.screenshot(`${this.currentTest.title}-passed`);
  //   }
  // });

  // TC-01: Valid login
  it('TC-01: Valid login redirects to dashboard', () => {
    cy.get('#username').type('moeezabidd@gmail.com');
    cy.get('#password').type('26Sept2004');
    cy.get('#rememberLogin').check();
    cy.get('#submitButton').click();

    cy.url().should('include', 'https://www.portfoliovisualizer.com/analysis');       // or adjust expected URL
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-02: Email exists? No → No account found
  it('TC-02: No account found', () => {
    const longEmail = 'a'.repeat(70) + '@gmail.com';

    cy.get('#username').type(longEmail);
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('The email address or password is incorrect').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-03: Invalid password → Invalid credentials
  it('TC-03: Invalid credentials', () => {
    cy.get('#username').type('test@nu.edu.pk');
    cy.get('#password').type('Wrong@123');
    cy.get('#submitButton').click();

    cy.contains('The email address or password is incorrect').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-04: Email >70 chars → Invalid format
  it('TC-04: Email exceeds allowed length → Invalid email format', () => {
    const email = 'a'.repeat(71) + '@gmail.com';

    cy.get('#username').type(email);
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('Email address not correct').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });

  
  // TC-05: Missing @ → invalid email
  it('TC-05: Invalid email missing @', () => {
    cy.get('#username').type('mgmail.com');
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('Email address not correct').should('be.visible');   // adjust exact message
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-06: Missing . extension
  it('TC-06: Invalid email missing dot after domain', () => {
    cy.get('#username').type('m@gmailcom');
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('Email address not correct').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-07: Only one-letter TLD
  it('TC-07: Invalid email with 1-char TLD', () => {
    cy.get('#username').type('m@gmail.c');
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('Email address not correct').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-08: Empty email
  it('TC-08: Email required', () => {
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('User account not specified').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-09: Incomplete email "user@"
  it('TC-09: Incomplete email address', () => {
    cy.get('#username').type('user@');
    cy.get('#password').type('Test@123');
    cy.get('#submitButton').click();

    cy.contains('Email address not correct').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-10: Empty password
  it('TC-10: Password required', () => {
    cy.get('#username').type('test@nu.edu.pk');
    cy.get('#submitButton').click();

    cy.contains('Password not specified').should('be.visible');
    cy.wait(500); // wait for 2 seconds between tests
  });


  // TC-11: Password less than 8 chars
  it('TC-11: Password must be >= 8 chars', () => {
    cy.get('#username').type('test@nu.edu.pk');
    cy.get('#password').type('1234567');
    cy.get('#submitButton').click();

    cy.contains('The email address or password is incorrect').should('be.visible');
  });

});
