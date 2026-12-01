package com.loanmanagement.loan_management_system.dto;

import com.loanmanagement.loan_management_system.entity.LoanStatus;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.util.StringUtils;

public class LoanDecisionValidator implements ConstraintValidator<ValidLoanDecision, LoanDecisionRequest> {

    @Override
    public boolean isValid(LoanDecisionRequest request, ConstraintValidatorContext context) {
        if (request == null || request.getStatus() != LoanStatus.REJECTED
                || StringUtils.hasText(request.getRemarks())) {
            return true;
        }

        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(context.getDefaultConstraintMessageTemplate())
                .addPropertyNode("remarks")
                .addConstraintViolation();
        return false;
    }
}
