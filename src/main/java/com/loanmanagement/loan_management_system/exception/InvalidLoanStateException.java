package com.loanmanagement.loan_management_system.exception;


public class InvalidLoanStateException extends RuntimeException {
    public InvalidLoanStateException(String message) {
        super(message);
    }
}
