package com.loanmanagement.loan_management_system.dto;


import com.loanmanagement.loan_management_system.entity.LoanStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@ValidLoanDecision
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoanDecisionRequest {

    @NotNull(message = "Status is required")
    private LoanStatus status;

    @jakarta.validation.constraints.Size(max = 500, message = "Remarks must not exceed 500 characters")
    private String remarks;
}
