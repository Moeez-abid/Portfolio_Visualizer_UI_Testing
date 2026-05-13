describe("Registration Form Test Suite", () => {

    beforeEach(() => {
        cy.visit("https://www.portfoliovisualizer.com/sign-up");   // change to real URL
    });
    afterEach(function () {
        if (this.currentTest.state === 'passed') {
            cy.screenshot(`${this.currentTest.title} - passed`);
        }
    });
    // Utility for simple typing
    const fill = (selector, value) => cy.get(selector).clear().type(value);

    // TC-01 – Baseline valid registration
    // it("TC-01: Valid Registration", () => {
    //     cy.get("#profileType").select("Financial Advisor");
    //     cy.get("#country").select("Afghanistan");
    //     cy.get("#marketRegion").select("North America");

    //     fill("#firstName", "M");
    //     fill("#lastName", "A");
    //     fill("#email", "mmmmmmmmmmmm@isb.nu.edu.pk");

    //     fill("#password", "12345678");
    //     fill("#confirmPassword", "12345678");
    //     cy.pause();
    //     cy.get("#submitButton").click();
    //     cy.contains("confirmation").should("be.visible");
    // });

    // TC-02 – Max-boundary long fields
    // it("TC-02: Max field lengths", () => {
    //     cy.get("#profileType").select("Financial Advisor");
    //     cy.get("#country").select("Zimbabwe");
    //     cy.get("#marketRegion").select("India");

    //     fill("#firstName", "M".repeat(128));
    //     fill("#lastName", "A".repeat(128));
    //     fill("#email", "z".repeat(70) + "@nu.edu.pk");
    //     fill("#company", "A".repeat(128));
    //     cy.get("#companyType").select("Sovereign Wealth Fund");

    //     fill("#password", "A".repeat(256));
    //     fill("#confirmPassword", "A".repeat(256));
    //     cy.pause();
    //     cy.get("#submitButton").click();
    //     cy.contains("confirmation").should("be.visible");
    // });

    // TC-03 – Academic, valid small fields
    // it("TC-03: Academic valid", () => {
    //     cy.get("#profileType").select("Academic");
    //     cy.get("#country").select("Afghanistan");
    //     cy.get("#marketRegion").select("North America");

    //     fill("#firstName", "M");
    //     fill("#lastName", "A");
    //     fill("#email", "madbad@gmail.com");
    //     fill("#password", "12345678");
    //     fill("#confirmPassword", "12345678");
    //     cy.pause();
    //     cy.get("#submitButton").click();
    //     cy.contains("confirmation").should("be.visible");
    // });

    // TC-04 – Missing profile type
    it("TC-04: Missing profile type", () => {
        cy.get("#submitButton").click();
        cy.contains("Please select profile type").should("be.visible");
    });

    // TC-05 – Business email invalid for advisor
    it("TC-05: Business email required", () => {
        cy.get("#profileType").select("Financial Advisor");
        fill("#email", "m@gmail.com");
        cy.get("#submitButton").click();
        cy.contains("Business email required").should("be.visible");
    });

    // TC-06 – Email > allowed length
    it("TC-06: Email too long", () => {
        cy.get("#profileType").select("Financial Advisor");
        fill("#email", "a".repeat(71) + "@nu.edu.pk");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-07 – Blank email
    it("TC-07: Email blank", () => {
        cy.get("#profileType").select("Financial Advisor");

        cy.get("#submitButton").click();
        cy.contains("Email not specified").should("be.visible");
    });

    // TC-08 – Invalid email pattern (missing @)
    it("TC-08: Invalid email format", () => {
        cy.get("#profileType").select("Financial Advisor");
        fill("#email", "mnu.edu.pk");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-09 – Invalid email pattern 2
    it("TC-09: Invalid email format", () => {
        cy.get("#profileType").select("Financial Advisor");
        fill("#email", "i233033@");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-10 – Company too long
    it("TC-10: Company too long", () => {
        cy.get("#profileType").select("Financial Advisor");
        fill("#company", "A".repeat(129));
        cy.get("#submitButton").click();
        cy.contains("Company name is not valid").should("be.visible");
    });

    // TC-11 – Company invalid chars
    it("TC-11: Company invalid chars", () => {
        cy.get("#profileType").select("Financial Advisor");
        fill("#company", "FAST@!");
        cy.get("#submitButton").click();
        cy.contains("Company name is not valid").should("be.visible");
    });

    // TC-12 – First name blank
    it("TC-12: First name blank", () => {
        fill("#email", "a".repeat(70) + "@gmail.com");
        cy.get("#submitButton").click();
        cy.contains("First name not specified").should("be.visible");
    });

    // TC-13 – First name too long
    it("TC-13: First name too long", () => {
        fill("#firstName", "M".repeat(129));
        cy.get("#submitButton").click();
        cy.contains("Name is not valid").should("be.visible");
    });

    // TC-14 – First name invalid chars
    it("TC-14: First name invalid characters", () => {
        fill("#firstName", "M1!");
        cy.get("#submitButton").click();
        cy.contains("Name is not valid").should("be.visible");
    });

    // TC-15 – Last name blank
    it("TC-15: Last name blank", () => {
        cy.get("#submitButton").click();
        cy.contains("Last name not specified").should("be.visible");
    });

    // TC-16 – Last name too long
    it("TC-16: Last name too long", () => {
        fill("#lastName", "A".repeat(129));
        cy.get("#submitButton").click();
        cy.contains("Name is not valid").should("be.visible");
    });

    // TC-17 – Last name invalid chars
    it("TC-17: Last name invalid chars", () => {
        fill("#lastName", "A1!");
        cy.get("#submitButton").click();
        cy.contains("Name is not valid").should("be.visible");
    });

    // TC-18 – Email too long (academic)
    it("TC-18: Academic email too long", () => {
        cy.get("#profileType").select("Academic");
        fill("#email", "a".repeat(71) + "@gmail.com");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-19 – Email invalid
    it("TC-19: Email missing @", () => {
        cy.get("#profileType").select("Academic");
        fill("#email", "mgmail.com");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-20 – Email missing dot
    it("TC-20: Email missing TLD dot", () => {
        cy.get("#profileType").select("Academic");
        fill("#email", "m@gmailcom");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-21 – Email TLD too short
    it("TC-21: Email invalid TLD", () => {
        cy.get("#profileType").select("Academic");
        fill("#email", "m@gmail.c");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-22 – Email blank
    it("TC-22: Blank email", () => {
        cy.get("#profileType").select("Academic");
        cy.get("#submitButton").click();
        cy.contains("Email not specified").should("be.visible");
    });

    // TC-23 – Email invalid format
    it("TC-23: Email invalid format", () => {
        cy.get("#profileType").select("Academic");
        fill("#email", "user@");
        cy.get("#submitButton").click();
        cy.contains("Email address is not valid").should("be.visible");
    });

    // TC-24 – Email already taken
    // it("TC-24: Email already taken", () => {
    //     cy.get("#profileType").select("Academic");
    //     fill("#email", "m@gmail.com");
    //     cy.get("#submitButton").click();
    //     cy.contains("An account for this email address has already been created").should("be.visible");
    // });

    // TC-25 – Password too short
    it("TC-25: Password too short", () => {
        fill("#password", "1234567");
        cy.get("#submitButton").click();
        cy.contains("Password should have at least 8 characters").should("be.visible");
    });

    // TC-26 – Password blank
    it("TC-26: Password blank", () => {
        cy.get("#submitButton").click();
        cy.contains("Password not specified").should("be.visible");
    });

    // TC-27 – Password too long
    it("TC-27: Password too long", () => {
        fill("#password", "A".repeat(257));
        cy.get("#submitButton").click();
        cy.contains("Password length cannot exceed 256 characters").should("be.visible");
    });

    // TC-28 – Password mismatch
    it("TC-28: Password mismatch", () => {
        fill("#password", "12345678");
        fill("#confirmPassword", "1234567");
        cy.get("#submitButton").click();
        cy.contains("Passwords do not match").should("be.visible");
    });

    // // TC-29 – reCAPTCHA unchecked (known bug)
    // it("TC-29: reCAPTCHA not checked (bug)", () => {
    //     cy.get("#profileType").select("Academic");
    //     fill("#email", "m@gmail.com");
    //     cy.get("#password", "12345678");
    //     fill("#confirmPassword", "12345678");

    //     cy.get("#submitButton").click();
    //     // Expected: should NOT register
    //     // Actual (bug): it registers
    //     cy.contains("confirmation").should("be.visible");
    // });

});
