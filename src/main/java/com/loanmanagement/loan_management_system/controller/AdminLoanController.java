package com.loanmanagement.loan_management_system.controller;


import com.loanmanagement.loan_management_system.dto.LoanDecisionRequest;
import com.loanmanagement.loan_management_system.dto.LoanResponse;
import com.loanmanagement.loan_management_system.dto.LoanStatsResponse;
import com.loanmanagement.loan_management_system.dto.PageResponse;
import com.loanmanagement.loan_management_system.entity.LoanStatus;
import com.loanmanagement.loan_management_system.service.LoanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/loans")
@RequiredArgsConstructor
@Validated
public class AdminLoanController {

    private final LoanService loanService;

    @GetMapping
    public ResponseEntity<PageResponse<LoanResponse>> getAllLoans(
            @RequestParam(required = false) LoanStatus status,
            @RequestParam(defaultValue = "0") @Min(value = 0, message = "Page must be zero or greater") int page,
            @RequestParam(defaultValue = "20") @Min(value = 1, message = "Size must be at least 1")
            @Max(value = 100, message = "Size must not exceed 100") int size) {
        return ResponseEntity.ok(loanService.getAllLoans(status, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<LoanStatsResponse> getLoanStats() {
        return ResponseEntity.ok(loanService.getLoanStats());
    }

    @PutMapping("/{loanId}/decision")
    public ResponseEntity<LoanResponse> decideLoan(@PathVariable Long loanId,
                                                   @Valid @RequestBody LoanDecisionRequest request) {
        return ResponseEntity.ok(loanService.decideLoan(loanId, request));
    }
}
