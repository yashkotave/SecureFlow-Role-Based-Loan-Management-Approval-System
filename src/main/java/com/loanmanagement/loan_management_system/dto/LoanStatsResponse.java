package com.loanmanagement.loan_management_system.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class LoanStatsResponse {
    private long total;
    private long pending;
    private long approved;
    private long rejected;
    private BigDecimal totalApprovedAmount;
}
