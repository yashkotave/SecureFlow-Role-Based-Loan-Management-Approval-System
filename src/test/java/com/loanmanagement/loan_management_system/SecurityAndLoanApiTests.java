package com.loanmanagement.loan_management_system;

import com.loanmanagement.loan_management_system.entity.Loan;
import com.loanmanagement.loan_management_system.entity.LoanStatus;
import com.loanmanagement.loan_management_system.entity.Role;
import com.loanmanagement.loan_management_system.entity.User;
import com.loanmanagement.loan_management_system.repository.LoanRepository;
import com.loanmanagement.loan_management_system.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:secureflow-api;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.seed-admin.email=test-admin-api@secureflow.local",
        "app.seed-admin.password=test-admin-password"
})
@AutoConfigureMockMvc
class SecurityAndLoanApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void cleanDatabase() {
        loanRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void publicRegistrationAlwaysCreatesCustomer() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "New User",
                                  "email": "new-user@example.com",
                                  "password": "password123",
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role", is("CUSTOMER")));

        User user = userRepository.findByEmail("new-user@example.com").orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(Role.CUSTOMER, user.getRole());
    }

    @Test
    @WithMockUser(username = "customer@example.com", roles = "CUSTOMER")
    void customerCannotAccessAdminLoans() throws Exception {
        mockMvc.perform(get("/api/admin/loans"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status", is(403)))
                .andExpect(jsonPath("$.path", is("/api/admin/loans")));
    }

    @Test
    void unauthenticatedRequestReturnsStructuredUnauthorizedError() throws Exception {
        mockMvc.perform(get("/api/customer/loans"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)))
                .andExpect(jsonPath("$.error", is("Unauthorized")))
                .andExpect(jsonPath("$.path", is("/api/customer/loans")));
    }

    @Test
    void currentUserEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));
    }

    @Test
    @WithMockUser(username = "profile@example.com", roles = "CUSTOMER")
    void currentUserEndpointReturnsAuthenticatedProfile() throws Exception {
        createUser("profile@example.com", Role.CUSTOMER);

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("Test User")))
                .andExpect(jsonPath("$.email", is("profile@example.com")))
                .andExpect(jsonPath("$.role", is("CUSTOMER")));
    }

    @Test
    @WithMockUser(username = "customer@example.com", roles = "CUSTOMER")
    void customerCannotReadAnotherCustomersLoan() throws Exception {
        createUser("customer@example.com", Role.CUSTOMER);
        User otherCustomer = createUser("other-customer@example.com", Role.CUSTOMER);
        Loan loan = createLoan(otherCustomer, LoanStatus.PENDING);

        mockMvc.perform(get("/api/customer/loans/{loanId}", loan.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status", is(403)))
                .andExpect(jsonPath("$.path", is("/api/customer/loans/" + loan.getId())));
    }

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void cannotDecideLoanMoreThanOnce() throws Exception {
        User customer = createUser("loan-owner@example.com", Role.CUSTOMER);
        Loan loan = createLoan(customer, LoanStatus.APPROVED);

        mockMvc.perform(put("/api/admin/loans/{loanId}/decision", loan.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "REJECTED",
                                  "remarks": "Decision changed"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status", is(400)))
                .andExpect(jsonPath("$.message", is("Only PENDING loans can be approved or rejected")));
    }

    private User createUser(String email, Role role) {
        return userRepository.saveAndFlush(User.builder()
                .fullName("Test User")
                .email(email)
                .password("not-used")
                .role(role)
                .build());
    }

    private Loan createLoan(User user, LoanStatus status) {
        return loanRepository.saveAndFlush(Loan.builder()
                .user(user)
                .amount(new BigDecimal("2500.00"))
                .purpose("Home repair")
                .status(status)
                .build());
    }
}
