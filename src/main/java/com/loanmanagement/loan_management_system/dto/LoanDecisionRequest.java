package com.loanmanagement.loan_management_system.dto;


import com.loanmanagement.loan_management_system.entity.LoanStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoanDecisionRequest {

    @NotNull(message = "Status is required")
    private LoanStatus status;

    private String remarks;
}
