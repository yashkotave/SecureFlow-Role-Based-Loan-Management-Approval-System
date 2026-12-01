package com.loanmanagement.loan_management_system.dto;


import com.loanmanagement.loan_management_system.entity.LoanStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoanResponse {
    private Long id;
    private BigDecimal amount;
    private String purpose;
    private LoanStatus status;
    private String remarks;
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;


    private String applicantName;
    private String applicantEmail;
}
