package com.loanmanagement.loan_management_system.dto;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = LoanDecisionValidator.class)
public @interface ValidLoanDecision {
    String message() default "Remarks are required when rejecting a loan";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
