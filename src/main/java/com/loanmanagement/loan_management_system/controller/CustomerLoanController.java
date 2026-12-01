package com.loanmanagement.loan_management_system.controller;


import com.loanmanagement.loan_management_system.dto.LoanApplyRequest;
import com.loanmanagement.loan_management_system.dto.LoanResponse;
import com.loanmanagement.loan_management_system.service.LoanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/loans")
@RequiredArgsConstructor
public class CustomerLoanController {

    private final LoanService loanService;

    @PostMapping
    public ResponseEntity<LoanResponse> applyForLoan(Authentication authentication,
                                                     @Valid @RequestBody LoanApplyRequest request) {
        LoanResponse response = loanService.applyForLoan(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<LoanResponse>> getMyLoans(Authentication authentication) {
        return ResponseEntity.ok(loanService.getMyLoans(authentication.getName()));
    }

    @GetMapping("/{loanId}")
    public ResponseEntity<LoanResponse> getMyLoanById(Authentication authentication,
                                                      @PathVariable Long loanId) {
        return ResponseEntity.ok(loanService.getMyLoanById(authentication.getName(), loanId));
    }
}