package com.loanmanagement.loan_management_system.exception;



public class UnauthorizedActionException extends RuntimeException {
    public UnauthorizedActionException(String message) {
        super(message);
    }
}
