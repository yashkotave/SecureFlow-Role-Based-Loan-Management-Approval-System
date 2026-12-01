package com.loanmanagement.loan_management_system.controller;


import com.loanmanagement.loan_management_system.dto.LoanApplyRequest;
import com.loanmanagement.loan_management_system.dto.LoanResponse;
import com.loanmanagement.loan_management_system.dto.PageResponse;
import com.loanmanagement.loan_management_system.service.LoanService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer/loans")
@RequiredArgsConstructor
@Validated
public class CustomerLoanController {

    private final LoanService loanService;

    @PostMapping
    public ResponseEntity<LoanResponse> applyForLoan(Authentication authentication,
                                                     @Valid @RequestBody LoanApplyRequest request) {
        LoanResponse response = loanService.applyForLoan(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<LoanResponse>> getMyLoans(
            Authentication authentication,
            @RequestParam(defaultValue = "0") @Min(value = 0, message = "Page must be zero or greater") int page,
            @RequestParam(defaultValue = "20") @Min(value = 1, message = "Size must be at least 1")
            @Max(value = 100, message = "Size must not exceed 100") int size) {
        return ResponseEntity.ok(loanService.getMyLoans(authentication.getName(), page, size));
    }

    @GetMapping("/{loanId}")
    public ResponseEntity<LoanResponse> getMyLoanById(Authentication authentication,
                                                      @PathVariable Long loanId) {
        return ResponseEntity.ok(loanService.getMyLoanById(authentication.getName(), loanId));
    }
}