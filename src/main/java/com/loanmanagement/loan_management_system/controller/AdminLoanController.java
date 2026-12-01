package com.loanmanagement.loan_management_system.controller;


import com.loanmanagement.loan_management_system.dto.LoanDecisionRequest;
import com.loanmanagement.loan_management_system.dto.LoanResponse;
import com.loanmanagement.loan_management_system.service.LoanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/loans")
@RequiredArgsConstructor
public class AdminLoanController {

    private final LoanService loanService;

    @GetMapping
    public ResponseEntity<List<LoanResponse>> getAllLoans() {
        return ResponseEntity.ok(loanService.getAllLoans());
    }

    @PutMapping("/{loanId}/decision")
    public ResponseEntity<LoanResponse> decideLoan(@PathVariable Long loanId,
                                                   @Valid @RequestBody LoanDecisionRequest request) {
        return ResponseEntity.ok(loanService.decideLoan(loanId, request));
    }
}
